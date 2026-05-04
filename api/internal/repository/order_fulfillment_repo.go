package repository

import (
	"context"

	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type OrderFulfillmentRepository struct {
	db bun.IDB
}

func NewOrderFulfillmentRepository(db bun.IDB) *OrderFulfillmentRepository {
	return &OrderFulfillmentRepository{db: db}
}

func (r *OrderFulfillmentRepository) Create(ctx context.Context, f *model.OrderFulfillment) error {
	_, err := r.db.NewInsert().Model(f).Exec(ctx)
	return err
}

func (r *OrderFulfillmentRepository) GetByOrderLineFK(ctx context.Context, orderLineFK int64) ([]model.OrderFulfillment, error) {
	out := make([]model.OrderFulfillment, 0)
	err := r.db.NewSelect().
		Model(&out).
		Relation("InventoryInstance").
		Where("of.order_line_fk = ?", orderLineFK).
		Scan(ctx)
	return out, err
}
