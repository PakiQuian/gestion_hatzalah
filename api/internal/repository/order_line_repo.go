package repository

import (
	"context"

	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type OrderLineRepository struct {
	db bun.IDB
}

func NewOrderLineRepository(db bun.IDB) *OrderLineRepository {
	return &OrderLineRepository{db: db}
}

func (r *OrderLineRepository) Create(ctx context.Context, line *model.OrderLine) error {
	_, err := r.db.NewInsert().Model(line).Exec(ctx)
	return err
}

func (r *OrderLineRepository) GetByID(ctx context.Context, id int64) (*model.OrderLine, error) {
	var line model.OrderLine
	err := r.db.NewSelect().
		Model(&line).
		Relation("Item").
		Relation("Fulfillments").
		Where("ol.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &line, nil
}

func (r *OrderLineRepository) GetByOrderFK(ctx context.Context, orderFK int64) ([]model.OrderLine, error) {
	lines := make([]model.OrderLine, 0)
	err := r.db.NewSelect().
		Model(&lines).
		Relation("Item").
		Relation("Fulfillments").
		Where("ol.order_fk = ?", orderFK).
		Scan(ctx)
	return lines, err
}
