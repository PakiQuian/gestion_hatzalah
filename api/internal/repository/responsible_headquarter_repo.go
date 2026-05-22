package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type ResponsibleHeadquarterRepository struct {
	db *bun.DB
}

func NewResponsibleHeadquarterRepository(db *bun.DB) *ResponsibleHeadquarterRepository {
	return &ResponsibleHeadquarterRepository{db: db}
}

func (r *ResponsibleHeadquarterRepository) GetByHeadquarterFK(ctx context.Context, headquarterFK int64) ([]model.ResponsibleHeadquarter, error) {
	var items []model.ResponsibleHeadquarter
	err := r.db.NewSelect().
		Model(&items).
		Relation("User").
		Where("rh.headquarter_fk = ?", headquarterFK).
		Scan(ctx)
	if items == nil {
		items = []model.ResponsibleHeadquarter{}
	}
	return items, err
}

func (r *ResponsibleHeadquarterRepository) Create(ctx context.Context, item *model.ResponsibleHeadquarter) error {
	_, err := r.db.NewInsert().Model(item).Exec(ctx)
	return err
}

func (r *ResponsibleHeadquarterRepository) ExistsByUserAndHeadquarter(ctx context.Context, userFK, headquarterFK int64) (bool, error) {
	return r.db.NewSelect().
		Model((*model.ResponsibleHeadquarter)(nil)).
		Where("user_fk = ? AND headquarter_fk = ?", userFK, headquarterFK).
		Exists(ctx)
}

func (r *ResponsibleHeadquarterRepository) Delete(ctx context.Context, userFK, headquarterFK int64) error {
	_, err := r.db.NewDelete().
		Model((*model.ResponsibleHeadquarter)(nil)).
		Where("user_fk = ? AND headquarter_fk = ?", userFK, headquarterFK).
		Exec(ctx)
	return err
}
