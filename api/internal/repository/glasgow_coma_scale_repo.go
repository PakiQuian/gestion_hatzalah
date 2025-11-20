package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type GlasgowComaScaleRepository struct {
	db bun.IDB
}

func NewGlasgowComaScaleRepository(db bun.IDB) *GlasgowComaScaleRepository {
	return &GlasgowComaScaleRepository{db: db}
}

func (r *GlasgowComaScaleRepository) GetAll(ctx context.Context) ([]model.GlasgowComaScale, error) {
	var scales []model.GlasgowComaScale
	err := r.db.NewSelect().
		Model(&scales).
		Relation("Report").
		Scan(ctx)
	return scales, err
}

func (r *GlasgowComaScaleRepository) Create(ctx context.Context, scale *model.GlasgowComaScale) error {
	_, err := r.db.NewInsert().Model(scale).Exec(ctx)
	return err
}

func (r *GlasgowComaScaleRepository) GetByID(ctx context.Context, id int64) (*model.GlasgowComaScale, error) {
	var scale model.GlasgowComaScale
	err := r.db.NewSelect().
		Model(&scale).
		Relation("Report").
		Where("gcs.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &scale, nil
}

func (r *GlasgowComaScaleRepository) GetByReportFK(ctx context.Context, reportFK int64) ([]model.GlasgowComaScale, error) {
	var scales []model.GlasgowComaScale
	err := r.db.NewSelect().
		Model(&scales).
		Relation("Report").
		Where("gcs.report_fk = ?", reportFK).
		Order("gcs.record_time ASC").
		Scan(ctx)
	return scales, err
}

func (r *GlasgowComaScaleRepository) GetByReportFKAndTime(ctx context.Context, reportFK int64, recordTime string) (*model.GlasgowComaScale, error) {
	var scale model.GlasgowComaScale
	err := r.db.NewSelect().
		Model(&scale).
		Relation("Report").
		Where("gcs.report_fk = ? AND gcs.record_time = ?", reportFK, recordTime).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &scale, nil
}

func (r *GlasgowComaScaleRepository) Update(ctx context.Context, scale *model.GlasgowComaScale) error {
	_, err := r.db.NewUpdate().Model(scale).Where("id = ?", scale.ID).Exec(ctx)
	return err
}

func (r *GlasgowComaScaleRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.GlasgowComaScale)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
