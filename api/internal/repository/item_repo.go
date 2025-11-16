package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type ItemRepository struct {
	db *bun.DB
}

func NewItemRepository(db *bun.DB) *ItemRepository {
	return &ItemRepository{db: db}
}

func (r *ItemRepository) GetAll(ctx context.Context, search string) ([]model.Item, error) {
	var items []model.Item
	query := r.db.NewSelect().
		Model(&items).
		Relation("ItemCategory").
		Relation("InventoryInstances").
		Relation("ItemRequests")

	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.WhereGroup(" AND ", func(q *bun.SelectQuery) *bun.SelectQuery {
			return q.
				Where("LOWER(i.name) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(i.description) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(itemcategory.name) LIKE LOWER(?)", searchPattern)
		})
	}

	err := query.Scan(ctx)
	return items, err
}

func (r *ItemRepository) Create(ctx context.Context, item *model.Item) error {
	_, err := r.db.NewInsert().Model(item).Exec(ctx)
	return err
}

func (r *ItemRepository) GetByID(ctx context.Context, id int64) (*model.Item, error) {
	var item model.Item
	err := r.db.NewSelect().
		Model(&item).
		Relation("ItemCategory").
		Relation("InventoryInstances").
		Relation("ItemRequests").
		Where("i.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &item, nil
}

func (r *ItemRepository) GetByItemCategoryFK(ctx context.Context, itemCategoryFK int64) ([]model.Item, error) {
	var items []model.Item
	err := r.db.NewSelect().
		Model(&items).
		Relation("ItemCategory").
		Relation("InventoryInstances").
		Relation("ItemRequests").
		Where("i.item_category_fk = ?", itemCategoryFK).
		Scan(ctx)
	return items, err
}

func (r *ItemRepository) GetByName(ctx context.Context, name string) (*model.Item, error) {
	var item model.Item
	err := r.db.NewSelect().
		Model(&item).
		Relation("ItemCategory").
		Relation("InventoryInstances").
		Relation("ItemRequests").
		Where("i.name = ?", name).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &item, nil
}

func (r *ItemRepository) GetTraceableItems(ctx context.Context) ([]model.Item, error) {
	var items []model.Item
	err := r.db.NewSelect().
		Model(&items).
		Relation("ItemCategory").
		Relation("InventoryInstances").
		Relation("ItemRequests").
		Where("i.is_traceable = ?", true).
		Scan(ctx)
	return items, err
}

func (r *ItemRepository) GetItemsRequiringMaintenance(ctx context.Context) ([]model.Item, error) {
	var items []model.Item
	err := r.db.NewSelect().
		Model(&items).
		Relation("ItemCategory").
		Relation("InventoryInstances").
		Relation("ItemRequests").
		Where("i.requires_maintenance = ?", true).
		Scan(ctx)
	return items, err
}

func (r *ItemRepository) Update(ctx context.Context, item *model.Item) error {
	_, err := r.db.NewUpdate().Model(item).Where("id = ?", item.ID).Exec(ctx)
	return err
}

func (r *ItemRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.Item)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
