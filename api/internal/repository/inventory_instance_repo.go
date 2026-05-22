package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type InventoryInstanceRepository struct {
	db bun.IDB
}

func NewInventoryInstanceRepository(db bun.IDB) *InventoryInstanceRepository {
	return &InventoryInstanceRepository{db: db}
}

func (r *InventoryInstanceRepository) GetAll(ctx context.Context, search string, status string, headquarterFK, institutionFK, volunteerFK *int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	query := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("Volunteer.User").
		Relation("ConsumptionLogs")

	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.WhereGroup(" AND ", func(q *bun.SelectQuery) *bun.SelectQuery {
			return q.
				Where("LOWER(item.name) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(ii.lot_number) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(ii.serial_number) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(item__item_category.name) LIKE LOWER(?)", searchPattern)
		})
	}

	if status != "" && status != "all" {
		query = query.Where("ii.status = ?", status)
	}

	if headquarterFK != nil {
		query = query.Where("ii.headquarter_fk = ?", *headquarterFK)
	}
	if institutionFK != nil {
		query = query.Where("ii.institution_fk = ?", *institutionFK)
	}
	if volunteerFK != nil {
		query = query.Where("ii.volunteer_fk = ?", *volunteerFK)
	}

	query = query.OrderExpr("(ii.expiration_date IS NULL) ASC, ii.expiration_date ASC")

	err := query.Scan(ctx)
	return instances, err
}

// GetForUserScope returns instances the user can see based on their volunteer record
// and responsible assignments. Additional filters (search, status, location sub-filter)
// are applied on top of the scope boundary.
func (r *InventoryInstanceRepository) GetForUserScope(
	ctx context.Context,
	userID int64,
	search, status string,
	headquarterFK, institutionFK, volunteerFK *int64,
) ([]model.InventoryInstance, error) {
	// Resolve scope: volunteer record
	var vol model.Volunteer
	hasVolunteer := r.db.NewSelect().Model(&vol).Where("v.user_fk = ?", userID).Scan(ctx) == nil

	// Resolve scope: responsible headquarters
	var hqResps []model.ResponsibleHeadquarter
	r.db.NewSelect().Model(&hqResps).Where("rh.user_fk = ?", userID).Scan(ctx) //nolint
	myHQIDs := make([]int64, 0, len(hqResps))
	for _, rh := range hqResps {
		myHQIDs = append(myHQIDs, rh.HeadquarterFK)
	}

	// Resolve scope: responsible institutions
	var instResps []model.ResponsibleInstitution
	r.db.NewSelect().Model(&instResps).Where("ri.user_fk = ?", userID).Scan(ctx) //nolint
	myInstIDs := make([]int64, 0, len(instResps))
	for _, ri := range instResps {
		myInstIDs = append(myInstIDs, ri.InstitutionFK)
	}

	if !hasVolunteer && len(myHQIDs) == 0 && len(myInstIDs) == 0 {
		return []model.InventoryInstance{}, nil
	}

	var instances []model.InventoryInstance
	query := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("Volunteer.User").
		Relation("ConsumptionLogs").
		WhereGroup(" AND ", func(q *bun.SelectQuery) *bun.SelectQuery {
			first := true
			if hasVolunteer {
				q = q.Where("ii.volunteer_fk = ?", vol.ID)
				first = false
			}
			if len(myHQIDs) > 0 {
				if first {
					q = q.Where("ii.headquarter_fk IN (?)", bun.In(myHQIDs))
					first = false
				} else {
					q = q.WhereOr("ii.headquarter_fk IN (?)", bun.In(myHQIDs))
				}
			}
			if len(myInstIDs) > 0 {
				if first {
					q = q.Where("ii.institution_fk IN (?)", bun.In(myInstIDs))
				} else {
					q = q.WhereOr("ii.institution_fk IN (?)", bun.In(myInstIDs))
				}
			}
			return q
		})

	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.WhereGroup(" AND ", func(q *bun.SelectQuery) *bun.SelectQuery {
			return q.
				Where("LOWER(item.name) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(ii.lot_number) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(ii.serial_number) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(item__item_category.name) LIKE LOWER(?)", searchPattern)
		})
	}
	if status != "" && status != "all" {
		query = query.Where("ii.status = ?", status)
	}

	// Sub-filter within scope — validate requested location belongs to user's scope
	if headquarterFK != nil {
		for _, id := range myHQIDs {
			if id == *headquarterFK {
				query = query.Where("ii.headquarter_fk = ?", *headquarterFK)
				break
			}
		}
	}
	if institutionFK != nil {
		for _, id := range myInstIDs {
			if id == *institutionFK {
				query = query.Where("ii.institution_fk = ?", *institutionFK)
				break
			}
		}
	}
	if volunteerFK != nil && hasVolunteer && *volunteerFK == vol.ID {
		query = query.Where("ii.volunteer_fk = ?", *volunteerFK)
	}

	query = query.OrderExpr("(ii.expiration_date IS NULL) ASC, ii.expiration_date ASC")
	err := query.Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) Create(ctx context.Context, instance *model.InventoryInstance) error {
	// Validar que solo un FK de ubicación esté establecido
	if err := instance.ValidateLocationFKs(); err != nil {
		return err
	}

	_, err := r.db.NewInsert().Model(instance).Exec(ctx)
	return err
}

func (r *InventoryInstanceRepository) GetByID(ctx context.Context, id int64) (*model.InventoryInstance, error) {
	var instance model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instance).
		Relation("Item").
		Relation("Item.ItemCategory").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("Volunteer.User").
		Relation("ConsumptionLogs").
		Where("ii.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &instance, nil
}

func (r *InventoryInstanceRepository) GetByItemFK(ctx context.Context, itemFK int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.item_fk = ?", itemFK).
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetByHeadquarterFK(ctx context.Context, headquarterFK int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.headquarter_fk = ?", headquarterFK).
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetByInstitutionFK(ctx context.Context, institutionFK int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.institution_fk = ?", institutionFK).
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetByVolunteerFK(ctx context.Context, volunteerFK int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.volunteer_fk = ?", volunteerFK).
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetByStatus(ctx context.Context, status string) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.status = ?", status).
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetExpiringSoon(ctx context.Context, days int) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.expiration_date <= NOW() + INTERVAL ? DAY", days).
		Where("ii.expiration_date IS NOT NULL").
		Order("ii.expiration_date ASC").
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetRequiringMaintenance(ctx context.Context) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.next_maintenance <= NOW()").
		Where("ii.next_maintenance IS NOT NULL").
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) Update(ctx context.Context, instance *model.InventoryInstance) error {
	// Validar que solo un FK de ubicación esté establecido
	if err := instance.ValidateLocationFKs(); err != nil {
		return err
	}

	_, err := r.db.NewUpdate().Model(instance).Where("id = ?", instance.ID).Exec(ctx)
	return err
}

func (r *InventoryInstanceRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.InventoryInstance)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}

// TransferLocation transfiere una instancia de inventario de una ubicación a otra
func (r *InventoryInstanceRepository) TransferLocation(ctx context.Context, instanceID int64, newLocationType string, newLocationID int64) error {
	instance, err := r.GetByID(ctx, instanceID)
	if err != nil {
		return err
	}

	// Establecer nueva ubicación
	instance.SetLocationFK(newLocationType, newLocationID)

	// Actualizar en la base de datos
	return r.Update(ctx, instance)
}

// DecrementRemaining atomically subtracts qty from remaining_quantity for the given
// instance, asserting the row had at least qty available. Returns the row affected
// count (0 when the assertion fails so the caller can detect oversell).
func (r *InventoryInstanceRepository) DecrementRemaining(ctx context.Context, instanceID int64, qty float64) (int64, error) {
	res, err := r.db.NewUpdate().
		Model((*model.InventoryInstance)(nil)).
		Set("remaining_quantity = remaining_quantity - ?", qty).
		Where("id = ?", instanceID).
		Where("remaining_quantity IS NOT NULL").
		Where("remaining_quantity >= ?", qty).
		Exec(ctx)
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

// SetStatus updates the status column for the given instance.
func (r *InventoryInstanceRepository) SetStatus(ctx context.Context, instanceID int64, status string) error {
	_, err := r.db.NewUpdate().
		Model((*model.InventoryInstance)(nil)).
		Set("status = ?", status).
		Where("id = ?", instanceID).
		Exec(ctx)
	return err
}

// MoveToVolunteer transfers an instance to a volunteer's backpack, clearing other
// location FKs in the same statement.
func (r *InventoryInstanceRepository) MoveToVolunteer(ctx context.Context, instanceID int64, volunteerFK int64) error {
	_, err := r.db.NewUpdate().
		Model((*model.InventoryInstance)(nil)).
		Set("volunteer_fk = ?", volunteerFK).
		Set("headquarter_fk = NULL").
		Set("institution_fk = NULL").
		Where("id = ?", instanceID).
		Exec(ctx)
	return err
}

// MoveToInTransit clears all location FKs and marks the instance as in_transit.
// Used when a refill order is fulfilled and the responsible picks up the supplies.
func (r *InventoryInstanceRepository) MoveToInTransit(ctx context.Context, instanceID int64) error {
	_, err := r.db.NewUpdate().
		Model((*model.InventoryInstance)(nil)).
		Set("volunteer_fk = NULL").
		Set("headquarter_fk = NULL").
		Set("institution_fk = NULL").
		Set("status = ?", model.InstanceStatusInTransit).
		Where("id = ?", instanceID).
		Exec(ctx)
	return err
}

// MoveToInstitution transfers an in-transit instance to its destination institution.
func (r *InventoryInstanceRepository) MoveToInstitution(ctx context.Context, instanceID int64, institutionFK int64) error {
	_, err := r.db.NewUpdate().
		Model((*model.InventoryInstance)(nil)).
		Set("institution_fk = ?", institutionFK).
		Set("volunteer_fk = NULL").
		Set("headquarter_fk = NULL").
		Set("status = ?", model.InstanceStatusAvailable).
		Where("id = ?", instanceID).
		Exec(ctx)
	return err
}

// MoveToHeadquarter transfers an in-transit instance to its destination headquarter.
func (r *InventoryInstanceRepository) MoveToHeadquarter(ctx context.Context, instanceID int64, headquarterFK int64) error {
	_, err := r.db.NewUpdate().
		Model((*model.InventoryInstance)(nil)).
		Set("headquarter_fk = ?", headquarterFK).
		Set("volunteer_fk = NULL").
		Set("institution_fk = NULL").
		Set("status = ?", model.InstanceStatusAvailable).
		Where("id = ?", instanceID).
		Exec(ctx)
	return err
}

// AvailableAtHeadquarter returns all instances of a given item currently sitting at
// a headquarter with a positive remaining_quantity, ordered by earliest expiry first
// (NULLs last). Used by the order fulfillment UI.
func (r *InventoryInstanceRepository) AvailableAtHeadquarter(ctx context.Context, headquarterFK int64, itemFK int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Where("ii.headquarter_fk = ?", headquarterFK).
		Where("ii.item_fk = ?", itemFK).
		Where("ii.remaining_quantity > 0").
		Where("ii.status NOT IN (?, ?, ?)",
			model.InstanceStatusEmpty,
			model.InstanceStatusConsumed,
			model.InstanceStatusDiscarded,
		).
		OrderExpr("(ii.expiration_date IS NULL) ASC, ii.expiration_date ASC, ii.id ASC").
		Scan(ctx)
	return instances, err
}

// LowStockForVolunteer returns a volunteer's backpack rows whose remaining quantity
// is at or below the per-item low_stock_threshold (when set).
func (r *InventoryInstanceRepository) LowStockForVolunteer(ctx context.Context, volunteerFK int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Item.ItemCategory").
		Where("ii.volunteer_fk = ?", volunteerFK).
		Where("ii.remaining_quantity IS NOT NULL").
		Where("item.low_stock_threshold IS NOT NULL").
		Where("ii.remaining_quantity <= item.low_stock_threshold").
		Where("ii.status NOT IN (?, ?, ?)",
			model.InstanceStatusConsumed,
			model.InstanceStatusEmpty,
			model.InstanceStatusDiscarded,
		).
		OrderExpr("ii.remaining_quantity ASC").
		Scan(ctx)
	return instances, err
}

// LowStockByHeadquarter returns aggregate (sum) per (item, headquarter) where the
// total remaining_quantity dropped at or below the catalog low_stock_threshold.
func (r *InventoryInstanceRepository) LowStockByHeadquarter(ctx context.Context) ([]model.LowStockAggregate, error) {
	rows := make([]model.LowStockAggregate, 0)
	err := r.db.NewSelect().
		TableExpr("inventory_instances AS ii").
		ColumnExpr("ii.headquarter_fk AS headquarter_fk").
		ColumnExpr("hq.name AS headquarter_name").
		ColumnExpr("ii.item_fk AS item_fk").
		ColumnExpr("it.name AS item_name").
		ColumnExpr("it.unit_of_measure AS unit_of_measure").
		ColumnExpr("it.low_stock_threshold AS low_stock_threshold").
		ColumnExpr("COALESCE(SUM(ii.remaining_quantity), 0) AS total_remaining").
		Join("JOIN items it ON it.id = ii.item_fk").
		Join("JOIN headquarters hq ON hq.id = ii.headquarter_fk").
		Where("ii.headquarter_fk IS NOT NULL").
		Where("it.low_stock_threshold IS NOT NULL").
		Where("ii.status NOT IN (?, ?, ?)",
			model.InstanceStatusConsumed,
			model.InstanceStatusEmpty,
			model.InstanceStatusDiscarded,
		).
		GroupExpr("ii.headquarter_fk, hq.name, ii.item_fk, it.name, it.unit_of_measure, it.low_stock_threshold").
		Having("COALESCE(SUM(ii.remaining_quantity), 0) <= it.low_stock_threshold").
		OrderExpr("hq.name ASC, it.name ASC").
		Scan(ctx, &rows)
	return rows, err
}
