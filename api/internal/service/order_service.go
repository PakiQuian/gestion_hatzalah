package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/websocket"
)

// OrderLineInput is the per-line payload accepted when creating an order.
type OrderLineInput struct {
	ItemFK            int64   `json:"itemFK"`
	RequestedQuantity float64 `json:"requestedQuantity"`
}

// CreateOrderInput is the body for creating a refill order from the mobile app.
type CreateOrderInput struct {
	SourceHeadquarterFK      int64            `json:"sourceHeadquarterFK"`
	DestinationVolunteerFK   *int64           `json:"destinationVolunteerFK,omitempty"`
	DestinationInstitutionFK *int64           `json:"destinationInstitutionFK,omitempty"`
	DestinationHeadquarterFK *int64           `json:"destinationHeadquarterFK,omitempty"`
	Notes                    *string          `json:"notes,omitempty"`
	Lines                    []OrderLineInput `json:"lines"`
}

// destinationCount returns how many destination FKs are set in the input.
func (in *CreateOrderInput) destinationCount() int {
	n := 0
	if in.DestinationVolunteerFK != nil {
		n++
	}
	if in.DestinationInstitutionFK != nil {
		n++
	}
	if in.DestinationHeadquarterFK != nil {
		n++
	}
	return n
}

// FulfillmentAllocation is one (line, instance, qty) tuple in a fulfillment payload.
type FulfillmentAllocation struct {
	OrderLineFK         int64   `json:"orderLineFK"`
	InventoryInstanceFK int64   `json:"inventoryInstanceFK"`
	Quantity            float64 `json:"quantity"`
}

// AvailabilityRow is one (instance) candidate returned to the fulfillment UI.
type AvailabilityRow struct {
	InstanceFK        int64    `json:"instanceFK"`
	SerialNumber      string   `json:"serialNumber"`
	LotNumber         string   `json:"lotNumber"`
	RemainingQuantity *float64 `json:"remainingQuantity"`
	Status            string   `json:"status"`
	ExpirationDate    *string  `json:"expirationDate,omitempty"`
}

// AvailabilitySummary is the response of CheckLineAvailability.
type AvailabilitySummary struct {
	ItemFK         int64             `json:"itemFK"`
	HeadquarterFK  int64             `json:"headquarterFK"`
	UnitOfMeasure  string            `json:"unitOfMeasure"`
	TotalRemaining float64           `json:"totalRemaining"`
	Candidates     []AvailabilityRow `json:"candidates"`
}

var (
	ErrOrderNotFound          = errors.New("order not found")
	ErrInvalidOrderStatus     = errors.New("invalid order status transition")
	ErrInsufficientStock      = errors.New("insufficient stock to fulfill order line")
	ErrInstanceWrongLocation  = errors.New("instance does not belong to source headquarter")
	ErrInstanceWrongItem      = errors.New("instance does not match order line item")
	ErrFulfillmentUnderquoted = errors.New("fulfillment allocations do not cover the requested line quantity")
	ErrNotRefillOrder         = errors.New("delivery confirmation is only valid for institution or headquarter destination orders")
	ErrNotAuthorized          = errors.New("not authorized to perform this action on the order")
)

type OrderService struct {
	repo                        *repository.OrderRepository
	inventoryRepo               *repository.InventoryInstanceRepository
	volunteerRepo               *repository.VolunteerRepository
	itemRepo                    *repository.ItemRepository
	responsibleInstitutionRepo  *repository.ResponsibleInstitutionRepository
	responsibleHeadquarterRepo  *repository.ResponsibleHeadquarterRepository
	uow                         repository.UnitOfWork
	hub                         *websocket.Hub
}

func NewOrderService(
	repo *repository.OrderRepository,
	inventoryRepo *repository.InventoryInstanceRepository,
	volunteerRepo *repository.VolunteerRepository,
	itemRepo *repository.ItemRepository,
	responsibleInstitutionRepo *repository.ResponsibleInstitutionRepository,
	responsibleHeadquarterRepo *repository.ResponsibleHeadquarterRepository,
	uow repository.UnitOfWork,
) *OrderService {
	return &OrderService{
		repo:                       repo,
		inventoryRepo:              inventoryRepo,
		volunteerRepo:              volunteerRepo,
		itemRepo:                   itemRepo,
		responsibleInstitutionRepo: responsibleInstitutionRepo,
		responsibleHeadquarterRepo: responsibleHeadquarterRepo,
		uow:                        uow,
	}
}

func (s *OrderService) SetHub(hub *websocket.Hub) {
	s.hub = hub
}

// CreateOrderForUser builds a multi-line order for the volunteer linked to userID.
func (s *OrderService) CreateOrderForUser(ctx context.Context, userID int64, in CreateOrderInput) (*model.Order, error) {
	if in.SourceHeadquarterFK <= 0 {
		return nil, fmt.Errorf("sourceHeadquarterFK is required")
	}
	if len(in.Lines) == 0 {
		return nil, fmt.Errorf("at least one line is required")
	}

	volunteer, err := s.volunteerRepo.GetByUserFK(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("volunteer profile not found for user: %w", err)
	}

	// Default destination is the requesting volunteer's own backpack.
	if in.destinationCount() == 0 {
		in.DestinationVolunteerFK = &volunteer.ID
	}
	if in.destinationCount() != 1 {
		return nil, fmt.Errorf("exactly one destination must be set (volunteer, institution, or headquarter)")
	}

	// Responsible validation for institution/HQ destinations.
	if in.DestinationInstitutionFK != nil {
		ok, err := s.responsibleInstitutionRepo.ExistsByUserAndInstitution(ctx, volunteer.UserFK, *in.DestinationInstitutionFK)
		if err != nil {
			return nil, fmt.Errorf("failed to check institution responsibility: %w", err)
		}
		if !ok {
			return nil, fmt.Errorf("%w: you are not responsible for institution %d", ErrNotAuthorized, *in.DestinationInstitutionFK)
		}
	}
	if in.DestinationHeadquarterFK != nil {
		ok, err := s.responsibleHeadquarterRepo.ExistsByUserAndHeadquarter(ctx, volunteer.UserFK, *in.DestinationHeadquarterFK)
		if err != nil {
			return nil, fmt.Errorf("failed to check headquarter responsibility: %w", err)
		}
		if !ok {
			return nil, fmt.Errorf("%w: you are not responsible for headquarter %d", ErrNotAuthorized, *in.DestinationHeadquarterFK)
		}
	}

	tx, err := s.uow.Begin()
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	order := &model.Order{
		RequesterVolunteerFK:     volunteer.ID,
		SourceHeadquarterFK:      in.SourceHeadquarterFK,
		DestinationVolunteerFK:   in.DestinationVolunteerFK,
		DestinationInstitutionFK: in.DestinationInstitutionFK,
		DestinationHeadquarterFK: in.DestinationHeadquarterFK,
		Status:                   model.OrderStatusPending,
		RequestedAt:              time.Now().UTC(),
		Notes:                    in.Notes,
	}
	if err := tx.Orders().Create(ctx, order); err != nil {
		return nil, fmt.Errorf("create order: %w", err)
	}

	for _, l := range in.Lines {
		if l.ItemFK <= 0 {
			return nil, fmt.Errorf("itemFK is required on every line")
		}
		if l.RequestedQuantity <= 0 {
			return nil, fmt.Errorf("requestedQuantity must be > 0")
		}
		item, err := tx.Items().GetByID(ctx, l.ItemFK)
		if err != nil {
			return nil, fmt.Errorf("item %d not found: %w", l.ItemFK, err)
		}
		uom := item.UnitOfMeasure
		if item.TrackingMode != model.TrackingModeBulk {
			if item.ContainerUnit != nil && *item.ContainerUnit != "" {
				uom = *item.ContainerUnit
			} else {
				uom = "unidades"
			}
		}
		line := &model.OrderLine{
			OrderFK:               order.ID,
			ItemFK:                l.ItemFK,
			RequestedQuantity:     l.RequestedQuantity,
			UnitOfMeasureSnapshot: uom,
		}
		if err := tx.OrderLines().Create(ctx, line); err != nil {
			return nil, fmt.Errorf("create order line: %w", err)
		}
	}

	if err := tx.Commit(); err != nil {
		return nil, err
	}

	return s.repo.GetByID(ctx, order.ID)
}

func (s *OrderService) ListOrders(ctx context.Context, status string, headquarterFK *int64) ([]model.Order, error) {
	return s.repo.List(ctx, status, headquarterFK)
}

func (s *OrderService) ListMyOrders(ctx context.Context, userID int64) ([]model.Order, error) {
	volunteer, err := s.volunteerRepo.GetByUserFK(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("volunteer profile not found for user: %w", err)
	}
	return s.repo.ListForVolunteer(ctx, volunteer.ID)
}

func (s *OrderService) GetOrderByID(ctx context.Context, id int64) (*model.Order, error) {
	o, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, ErrOrderNotFound
	}
	return o, nil
}

// ApproveOrder moves an order from pending to approved.
func (s *OrderService) ApproveOrder(ctx context.Context, orderID int64, adminUserID int64) error {
	order, err := s.repo.GetByID(ctx, orderID)
	if err != nil {
		return ErrOrderNotFound
	}
	if !model.CanTransitionOrderStatus(order.Status, model.OrderStatusApproved) {
		return fmt.Errorf("%w: %s -> approved", ErrInvalidOrderStatus, order.Status)
	}
	now := time.Now().UTC()
	order.Status = model.OrderStatusApproved
	order.DecidedAt = &now
	order.DecidedByUserFK = &adminUserID
	order.DecisionReason = nil
	if err := s.repo.Update(ctx, order); err != nil {
		return err
	}
	s.broadcastOrderStatus(order, "order_approved")
	return nil
}

// RejectOrder moves an order to rejected, recording the reason.
func (s *OrderService) RejectOrder(ctx context.Context, orderID int64, adminUserID int64, reason string) error {
	order, err := s.repo.GetByID(ctx, orderID)
	if err != nil {
		return ErrOrderNotFound
	}
	if !model.CanTransitionOrderStatus(order.Status, model.OrderStatusRejected) {
		return fmt.Errorf("%w: %s -> rejected", ErrInvalidOrderStatus, order.Status)
	}
	now := time.Now().UTC()
	order.Status = model.OrderStatusRejected
	order.DecidedAt = &now
	order.DecidedByUserFK = &adminUserID
	if reason != "" {
		r := reason
		order.DecisionReason = &r
	}
	if err := s.repo.Update(ctx, order); err != nil {
		return err
	}
	s.broadcastOrderStatus(order, "order_rejected")
	return nil
}

// broadcastOrderStatus sends a WebSocket notification to the order requester.
func (s *OrderService) broadcastOrderStatus(order *model.Order, msgType string) {
	if s.hub == nil || order.RequesterVolunteer == nil {
		return
	}
	s.hub.SendToUser(order.RequesterVolunteer.UserFK, msgType, map[string]interface{}{
		"order_id": order.ID,
		"status":   order.Status,
	})
}

// FulfillOrder moves stock from the source headquarter to the destination volunteer
// inside one transaction. Per allocation:
//   - For serialized modes (single / pack / volumetric): the WHOLE instance moves to
//     the volunteer (its remaining_quantity stays intact for later consumption).
//     The allocation.Quantity must equal the instance.remaining_quantity.
//   - For bulk mode: an allocation may take part of a lot. If it equals the lot's
//     remaining_quantity the instance is just transferred. If it's less, the source
//     row is decremented and a new bulk lot row is created at the volunteer with
//     the allocated quantity (lot/expiry preserved, synthetic serial appended).
//
// All-or-nothing semantics: every allocation must be valid (item match, location
// match, sufficient stock); the sum of allocated quantity per line must be >= the
// line's requested_quantity. On any failure the transaction rolls back.
func (s *OrderService) FulfillOrder(
	ctx context.Context,
	orderID int64,
	allocations []FulfillmentAllocation,
	adminUserID int64,
) error {
	if len(allocations) == 0 {
		return fmt.Errorf("at least one allocation is required")
	}

	order, err := s.repo.GetByID(ctx, orderID)
	if err != nil {
		return ErrOrderNotFound
	}
	if !model.CanTransitionOrderStatus(order.Status, model.OrderStatusFulfilled) {
		return fmt.Errorf("%w: %s -> fulfilled (must be approved first)", ErrInvalidOrderStatus, order.Status)
	}

	linesByID := make(map[int64]*model.OrderLine, len(order.Lines))
	allocSumPerLine := make(map[int64]float64, len(order.Lines))
	allocCountPerLine := make(map[int64]int64, len(order.Lines))
	lineIsBulk := make(map[int64]bool, len(order.Lines))
	for i := range order.Lines {
		l := &order.Lines[i]
		linesByID[l.ID] = l
		allocSumPerLine[l.ID] = 0
		allocCountPerLine[l.ID] = 0
	}

	tx, err := s.uow.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	for _, a := range allocations {
		if a.Quantity <= 0 {
			return fmt.Errorf("allocation quantity must be > 0")
		}
		line, ok := linesByID[a.OrderLineFK]
		if !ok {
			return fmt.Errorf("orderLineFK %d does not belong to order %d", a.OrderLineFK, orderID)
		}

		instance, err := tx.InventoryInstances().GetByID(ctx, a.InventoryInstanceFK)
		if err != nil {
			return fmt.Errorf("inventory instance %d not found: %w", a.InventoryInstanceFK, err)
		}
		if instance.ItemFK != line.ItemFK {
			return ErrInstanceWrongItem
		}
		if instance.HeadquarterFK == nil || *instance.HeadquarterFK != order.SourceHeadquarterFK {
			return ErrInstanceWrongLocation
		}
		var remaining float64
		if instance.RemainingQuantity != nil {
			remaining = *instance.RemainingQuantity
		}
		if remaining+1e-9 < a.Quantity {
			return fmt.Errorf("%w: la instancia %d tiene %.2f disponible, se solicitaron %.2f",
				ErrInsufficientStock, instance.ID, remaining, a.Quantity)
		}

		isBulk := instance.Item != nil && instance.Item.TrackingMode == model.TrackingModeBulk
		fullTransfer := remaining-a.Quantity <= 1e-9
		isRefill := order.IsRefillOrder()

		if isBulk && !fullTransfer {
			// Split the lot: decrement source, create a new bulk row at the destination.
			rows, err := tx.InventoryInstances().DecrementRemaining(ctx, instance.ID, a.Quantity)
			if err != nil {
				return err
			}
			if rows == 0 {
				return fmt.Errorf("%w: instance %d", ErrInsufficientStock, instance.ID)
			}
			newRemaining := remaining - a.Quantity
			newStatus := model.ComputeStatusFromRemaining(instance.Item, newRemaining, instance.Status)
			if newStatus != instance.Status {
				if err := tx.InventoryInstances().SetStatus(ctx, instance.ID, newStatus); err != nil {
					return err
				}
			}

			qty := a.Quantity
			split := &model.InventoryInstance{
				ItemFK:            instance.ItemFK,
				LotNumber:         instance.LotNumber,
				SerialNumber:      fmt.Sprintf("%s-S%d", instance.SerialNumber, time.Now().UnixNano()),
				ExpirationDate:    instance.ExpirationDate,
				LastMaintenance:   instance.LastMaintenance,
				NextMaintenance:   instance.NextMaintenance,
				RemainingQuantity: &qty,
			}
			if isRefill {
				split.Status = model.InstanceStatusInTransit
				// No location FK — instance is in transit with the responsible.
			} else {
				split.Status = model.InstanceStatusAvailable
				split.SetLocationFK("volunteer", *order.DestinationVolunteerFK)
			}
			if err := tx.InventoryInstances().Create(ctx, split); err != nil {
				return err
			}

			userPtr := adminUserID
			f := &model.OrderFulfillment{
				OrderLineFK:         a.OrderLineFK,
				InventoryInstanceFK: split.ID,
				QuantityTransferred: a.Quantity,
				CreatedByUserFK:     &userPtr,
			}
			if err := tx.OrderFulfillments().Create(ctx, f); err != nil {
				return err
			}
		} else {
			// Full transfer: move the existing instance; remaining stays intact.
			if !isBulk && !fullTransfer {
				return fmt.Errorf("artículo seriado %d: la asignación debe ser igual a la cantidad restante de la instancia (%.2f), se recibieron %.2f",
					instance.Item.ID, remaining, a.Quantity)
			}
			if isRefill {
				if err := tx.InventoryInstances().MoveToInTransit(ctx, instance.ID); err != nil {
					return err
				}
			} else {
				if err := tx.InventoryInstances().MoveToVolunteer(ctx, instance.ID, *order.DestinationVolunteerFK); err != nil {
					return err
				}
			}

			userPtr := adminUserID
			f := &model.OrderFulfillment{
				OrderLineFK:         a.OrderLineFK,
				InventoryInstanceFK: instance.ID,
				QuantityTransferred: a.Quantity,
				CreatedByUserFK:     &userPtr,
			}
			if err := tx.OrderFulfillments().Create(ctx, f); err != nil {
				return err
			}
		}

		allocSumPerLine[line.ID] += a.Quantity
		allocCountPerLine[line.ID]++
		lineIsBulk[line.ID] = isBulk
	}

	// Verify each line is fully fulfilled.
	// Bulk lines: sum of transferred quantities must meet requestedQuantity.
	// Serialized lines: number of instances allocated must meet requestedQuantity.
	for _, line := range order.Lines {
		if lineIsBulk[line.ID] {
			if allocSumPerLine[line.ID]+1e-9 < line.RequestedQuantity {
				return fmt.Errorf("%w: línea %d asignó %.2f de %.2f solicitados",
					ErrFulfillmentUnderquoted, line.ID, allocSumPerLine[line.ID], line.RequestedQuantity)
			}
		} else {
			count := float64(allocCountPerLine[line.ID])
			if count+1e-9 < line.RequestedQuantity {
				return fmt.Errorf("%w: línea %d asignó %d instancias de %.0f solicitadas",
					ErrFulfillmentUnderquoted, line.ID, allocCountPerLine[line.ID], line.RequestedQuantity)
			}
		}
	}

	now := time.Now().UTC()
	order.Status = model.OrderStatusFulfilled
	order.FulfilledAt = &now
	order.FulfilledByUserFK = &adminUserID
	if err := tx.Orders().Update(ctx, order); err != nil {
		return err
	}

	if err := tx.Commit(); err != nil {
		return err
	}

	s.broadcastOrderStatus(order, "order_fulfilled")
	return nil
}

// DeliverOrder confirms that the responsible has physically deposited the supplies
// at the destination institution or headquarter. Moves instances from in_transit
// to their destination and advances the order to delivered.
func (s *OrderService) DeliverOrder(ctx context.Context, orderID int64, userID int64) (*model.Order, error) {
	order, err := s.repo.GetByID(ctx, orderID)
	if err != nil {
		return nil, ErrOrderNotFound
	}
	if !order.IsRefillOrder() {
		return nil, ErrNotRefillOrder
	}
	if !model.CanTransitionOrderStatus(order.Status, model.OrderStatusDelivered) {
		return nil, fmt.Errorf("%w: %s -> delivered (must be fulfilled first)", ErrInvalidOrderStatus, order.Status)
	}

	// Authorization (requester vs admin) is enforced in the handler before calling this method.

	tx, err := s.uow.Begin()
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	for _, line := range order.Lines {
		for _, fulfillment := range line.Fulfillments {
			if order.DestinationInstitutionFK != nil {
				if err := tx.InventoryInstances().MoveToInstitution(ctx, fulfillment.InventoryInstanceFK, *order.DestinationInstitutionFK); err != nil {
					return nil, fmt.Errorf("failed to move instance %d to institution: %w", fulfillment.InventoryInstanceFK, err)
				}
			} else if order.DestinationHeadquarterFK != nil {
				if err := tx.InventoryInstances().MoveToHeadquarter(ctx, fulfillment.InventoryInstanceFK, *order.DestinationHeadquarterFK); err != nil {
					return nil, fmt.Errorf("failed to move instance %d to headquarter: %w", fulfillment.InventoryInstanceFK, err)
				}
			}
		}
	}

	now := time.Now().UTC()
	order.Status = model.OrderStatusDelivered
	order.DeliveredAt = &now
	order.DeliveredByUserFK = &userID
	if err := tx.Orders().Update(ctx, order); err != nil {
		return nil, err
	}

	if err := tx.Commit(); err != nil {
		return nil, err
	}

	s.broadcastOrderStatus(order, "order_delivered")
	return s.repo.GetByID(ctx, orderID)
}

// CheckLineAvailability returns the candidate instances at the given headquarter for an item
// alongside the total remaining quantity available, so the UI can warn for insufficient stock.
func (s *OrderService) CheckLineAvailability(ctx context.Context, headquarterFK int64, itemFK int64) (*AvailabilitySummary, error) {
	item, err := s.itemRepo.GetByID(ctx, itemFK)
	if err != nil {
		return nil, fmt.Errorf("item %d not found: %w", itemFK, err)
	}
	candidates, err := s.inventoryRepo.AvailableAtHeadquarter(ctx, headquarterFK, itemFK)
	if err != nil {
		return nil, err
	}
	rows := make([]AvailabilityRow, 0, len(candidates))
	var total float64
	for i := range candidates {
		c := candidates[i]
		row := AvailabilityRow{
			InstanceFK:        c.ID,
			SerialNumber:      c.SerialNumber,
			LotNumber:         c.LotNumber,
			RemainingQuantity: c.RemainingQuantity,
			Status:            c.Status,
		}
		if c.ExpirationDate != nil {
			s := c.ExpirationDate.Format("2006-01-02")
			row.ExpirationDate = &s
		}
		if c.RemainingQuantity != nil {
			total += *c.RemainingQuantity
		}
		rows = append(rows, row)
	}
	return &AvailabilitySummary{
		ItemFK:         itemFK,
		HeadquarterFK:  headquarterFK,
		UnitOfMeasure:  item.UnitOfMeasure,
		TotalRemaining: total,
		Candidates:     rows,
	}, nil
}
