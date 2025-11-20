package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type InstitutionRepository struct {
	db *bun.DB
}

func NewInstitutionRepository(db *bun.DB) *InstitutionRepository {
	return &InstitutionRepository{db: db}
}

func (r *InstitutionRepository) GetAll(ctx context.Context) ([]model.Institution, error) {
	var institutions []model.Institution
	err := r.db.NewSelect().Model(&institutions).Scan(ctx)
	return institutions, err
}

func (r *InstitutionRepository) Create(ctx context.Context, institution *model.Institution) error {
	_, err := r.db.NewInsert().Model(institution).Exec(ctx)
	return err
}

func (r *InstitutionRepository) GetByID(ctx context.Context, id int64) (*model.Institution, error) {
	var institution model.Institution
	err := r.db.NewSelect().
		Model(&institution).
		Where("i.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &institution, nil
}

func (r *InstitutionRepository) GetByName(ctx context.Context, name string) (*model.Institution, error) {
	var institution model.Institution
	err := r.db.NewSelect().
		Model(&institution).
		Where("i.name = ?", name).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &institution, nil
}

func (r *InstitutionRepository) GetByAddress(ctx context.Context, address string) ([]model.Institution, error) {
	var institutions []model.Institution
	err := r.db.NewSelect().
		Model(&institutions).
		Where("i.address = ?", address).
		Scan(ctx)
	return institutions, err
}

func (r *InstitutionRepository) Update(ctx context.Context, institution *model.Institution) error {
	_, err := r.db.NewUpdate().Model(institution).Where("id = ?", institution.ID).Exec(ctx)
	return err
}

func (r *InstitutionRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.Institution)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
