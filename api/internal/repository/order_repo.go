package repository

import (
	"context"

	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type OrderRepository struct {
	db bun.IDB
}

func NewOrderRepository(db bun.IDB) *OrderRepository {
	return &OrderRepository{db: db}
}

func (r *OrderRepository) Create(ctx context.Context, order *model.Order) error {
	_, err := r.db.NewInsert().Model(order).Exec(ctx)
	return err
}

func (r *OrderRepository) GetByID(ctx context.Context, id int64) (*model.Order, error) {
	var order model.Order
	err := r.db.NewSelect().
		Model(&order).
		Relation("RequesterVolunteer").
		Relation("RequesterVolunteer.User").
		Relation("DestinationVolunteer").
		Relation("DestinationVolunteer.User").
		Relation("SourceHeadquarter").
		Relation("DecidedByUser").
		Relation("FulfilledByUser").
		Relation("Lines").
		Relation("Lines.Item").
		Relation("Lines.Item.ItemCategory").
		Relation("Lines.Fulfillments").
		Relation("Lines.Fulfillments.InventoryInstance").
		Where("o.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &order, nil
}

func (r *OrderRepository) List(ctx context.Context, status string, headquarterFK *int64) ([]model.Order, error) {
	orders := make([]model.Order, 0)
	q := r.db.NewSelect().
		Model(&orders).
		Relation("RequesterVolunteer").
		Relation("RequesterVolunteer.User").
		Relation("SourceHeadquarter").
		Relation("Lines").
		Relation("Lines.Item")
	if status != "" && status != "all" {
		q = q.Where("o.status = ?", status)
	}
	if headquarterFK != nil {
		q = q.Where("o.source_headquarter_fk = ?", *headquarterFK)
	}
	q = q.OrderExpr("o.requested_at DESC")
	err := q.Scan(ctx)
	return orders, err
}

func (r *OrderRepository) ListForVolunteer(ctx context.Context, volunteerFK int64) ([]model.Order, error) {
	orders := make([]model.Order, 0)
	err := r.db.NewSelect().
		Model(&orders).
		Relation("SourceHeadquarter").
		Relation("Lines").
		Relation("Lines.Item").
		Where("o.requester_volunteer_fk = ?", volunteerFK).
		OrderExpr("o.requested_at DESC").
		Scan(ctx)
	return orders, err
}

func (r *OrderRepository) Update(ctx context.Context, order *model.Order) error {
	_, err := r.db.NewUpdate().Model(order).Where("id = ?", order.ID).Exec(ctx)
	return err
}

func (r *OrderRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.Order)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
