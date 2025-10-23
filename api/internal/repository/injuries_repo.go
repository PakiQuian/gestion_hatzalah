package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type InjuriesRepository struct {
	db *bun.DB
}

func NewInjuriesRepository(db *bun.DB) *InjuriesRepository {
	return &InjuriesRepository{db: db}
}

func (r *InjuriesRepository) GetAll(ctx context.Context) ([]model.Injuries, error) {
	var injuries []model.Injuries
	err := r.db.NewSelect().
		Model(&injuries).
		Relation("Report").
		Scan(ctx)
	return injuries, err
}

func (r *InjuriesRepository) Create(ctx context.Context, injuries *model.Injuries) error {
	_, err := r.db.NewInsert().Model(injuries).Exec(ctx)
	return err
}

func (r *InjuriesRepository) GetByID(ctx context.Context, id int64) (*model.Injuries, error) {
	var injuries model.Injuries
	err := r.db.NewSelect().
		Model(&injuries).
		Relation("Report").
		Where("i.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &injuries, nil
}

func (r *InjuriesRepository) GetByReportFK(ctx context.Context, reportFK int64) ([]model.Injuries, error) {
	var injuries []model.Injuries
	err := r.db.NewSelect().
		Model(&injuries).
		Relation("Report").
		Where("i.report_fk = ?", reportFK).
		Scan(ctx)
	return injuries, err
}

func (r *InjuriesRepository) GetByInjuryType(ctx context.Context, injuryType string) ([]model.Injuries, error) {
	var injuries []model.Injuries
	err := r.db.NewSelect().
		Model(&injuries).
		Relation("Report").
		Where("i.injury_type = ?", injuryType).
		Scan(ctx)
	return injuries, err
}

func (r *InjuriesRepository) GetByLocation(ctx context.Context, location string) ([]model.Injuries, error) {
	var injuries []model.Injuries
	err := r.db.NewSelect().
		Model(&injuries).
		Relation("Report").
		Where("i.location = ?", location).
		Scan(ctx)
	return injuries, err
}

func (r *InjuriesRepository) Update(ctx context.Context, injuries *model.Injuries) error {
	_, err := r.db.NewUpdate().Model(injuries).Where("id = ?", injuries.ID).Exec(ctx)
	return err
}

func (r *InjuriesRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.Injuries)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
