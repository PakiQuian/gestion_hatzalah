package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type HeadquartersRepository struct {
	db *bun.DB
}

func NewHeadquartersRepository(db *bun.DB) *HeadquartersRepository {
	return &HeadquartersRepository{db: db}
}

func (r *HeadquartersRepository) GetAll(ctx context.Context) ([]model.Headquarters, error) {
	var headquarters []model.Headquarters
	err := r.db.NewSelect().Model(&headquarters).Scan(ctx)
	return headquarters, err
}

func (r *HeadquartersRepository) Create(ctx context.Context, headquarters *model.Headquarters) error {
	_, err := r.db.NewInsert().Model(headquarters).Exec(ctx)
	return err
}

func (r *HeadquartersRepository) GetByID(ctx context.Context, id int64) (*model.Headquarters, error) {
	var headquarters model.Headquarters
	err := r.db.NewSelect().
		Model(&headquarters).
		Where("h.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &headquarters, nil
}

func (r *HeadquartersRepository) GetByName(ctx context.Context, name string) (*model.Headquarters, error) {
	var headquarters model.Headquarters
	err := r.db.NewSelect().
		Model(&headquarters).
		Where("h.name = ?", name).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &headquarters, nil
}

func (r *HeadquartersRepository) GetByAddress(ctx context.Context, address string) ([]model.Headquarters, error) {
	var headquarters []model.Headquarters
	err := r.db.NewSelect().
		Model(&headquarters).
		Where("h.address = ?", address).
		Scan(ctx)
	return headquarters, err
}

func (r *HeadquartersRepository) Update(ctx context.Context, headquarters *model.Headquarters) error {
	_, err := r.db.NewUpdate().Model(headquarters).Where("id = ?", headquarters.ID).Exec(ctx)
	return err
}

func (r *HeadquartersRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.Headquarters)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
