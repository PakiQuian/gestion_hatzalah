package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type ItemCategoryRepository struct {
	db *bun.DB
}

func NewItemCategoryRepository(db *bun.DB) *ItemCategoryRepository {
	return &ItemCategoryRepository{db: db}
}

func (r *ItemCategoryRepository) GetAll(ctx context.Context, search string) ([]model.ItemCategory, error) {
	var itemCategories []model.ItemCategory
	query := r.db.NewSelect().
		Model(&itemCategories).
		Relation("Items")

	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.Where("LOWER(ic.name) LIKE LOWER(?)", searchPattern)
	}

	err := query.Scan(ctx)
	return itemCategories, err
}

func (r *ItemCategoryRepository) Create(ctx context.Context, itemCategory *model.ItemCategory) error {
	_, err := r.db.NewInsert().Model(itemCategory).Exec(ctx)
	return err
}

func (r *ItemCategoryRepository) GetByID(ctx context.Context, id int64) (*model.ItemCategory, error) {
	var itemCategory model.ItemCategory
	err := r.db.NewSelect().
		Model(&itemCategory).
		Relation("Items").
		Where("ic.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &itemCategory, nil
}

func (r *ItemCategoryRepository) GetByName(ctx context.Context, name string) (*model.ItemCategory, error) {
	var itemCategory model.ItemCategory
	err := r.db.NewSelect().
		Model(&itemCategory).
		Relation("Items").
		Where("ic.name = ?", name).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &itemCategory, nil
}

func (r *ItemCategoryRepository) Update(ctx context.Context, itemCategory *model.ItemCategory) error {
	_, err := r.db.NewUpdate().Model(itemCategory).Where("id = ?", itemCategory.ID).Exec(ctx)
	return err
}

func (r *ItemCategoryRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.ItemCategory)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
