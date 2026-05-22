package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type ResponsibleInstitutionRepository struct {
	db *bun.DB
}

func NewResponsibleInstitutionRepository(db *bun.DB) *ResponsibleInstitutionRepository {
	return &ResponsibleInstitutionRepository{db: db}
}

func (r *ResponsibleInstitutionRepository) GetByInstitutionFK(ctx context.Context, institutionFK int64) ([]model.ResponsibleInstitution, error) {
	var items []model.ResponsibleInstitution
	err := r.db.NewSelect().
		Model(&items).
		Relation("User").
		Where("ri.institution_fk = ?", institutionFK).
		Scan(ctx)
	if items == nil {
		items = []model.ResponsibleInstitution{}
	}
	return items, err
}

func (r *ResponsibleInstitutionRepository) Create(ctx context.Context, item *model.ResponsibleInstitution) error {
	_, err := r.db.NewInsert().Model(item).Exec(ctx)
	return err
}

func (r *ResponsibleInstitutionRepository) ExistsByUserAndInstitution(ctx context.Context, userFK, institutionFK int64) (bool, error) {
	return r.db.NewSelect().
		Model((*model.ResponsibleInstitution)(nil)).
		Where("user_fk = ? AND institution_fk = ?", userFK, institutionFK).
		Exists(ctx)
}

func (r *ResponsibleInstitutionRepository) Delete(ctx context.Context, userFK, institutionFK int64) error {
	_, err := r.db.NewDelete().
		Model((*model.ResponsibleInstitution)(nil)).
		Where("user_fk = ? AND institution_fk = ?", userFK, institutionFK).
		Exec(ctx)
	return err
}
