package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type AppliedTreatmentRepository struct {
	db bun.IDB
}

func NewAppliedTreatmentRepository(db bun.IDB) *AppliedTreatmentRepository {
	return &AppliedTreatmentRepository{db: db}
}

func (r *AppliedTreatmentRepository) GetAll(ctx context.Context) ([]model.AppliedTreatment, error) {
	var treatments []model.AppliedTreatment
	err := r.db.NewSelect().
		Model(&treatments).
		Relation("Report").
		Scan(ctx)
	return treatments, err
}

func (r *AppliedTreatmentRepository) Create(ctx context.Context, treatment *model.AppliedTreatment) error {
	_, err := r.db.NewInsert().Model(treatment).Exec(ctx)
	return err
}

func (r *AppliedTreatmentRepository) GetByID(ctx context.Context, id int64) (*model.AppliedTreatment, error) {
	var treatment model.AppliedTreatment
	err := r.db.NewSelect().
		Model(&treatment).
		Relation("Report").
		Where("at.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &treatment, nil
}

func (r *AppliedTreatmentRepository) GetByReportFK(ctx context.Context, reportFK int64) ([]model.AppliedTreatment, error) {
	var treatments []model.AppliedTreatment
	err := r.db.NewSelect().
		Model(&treatments).
		Relation("Report").
		Where("at.report_fk = ?", reportFK).
		Scan(ctx)
	return treatments, err
}

func (r *AppliedTreatmentRepository) GetByTreatmentType(ctx context.Context, treatmentType string) ([]model.AppliedTreatment, error) {
	var treatments []model.AppliedTreatment
	err := r.db.NewSelect().
		Model(&treatments).
		Relation("Report").
		Where("at.treatment_type = ?", treatmentType).
		Scan(ctx)
	return treatments, err
}

func (r *AppliedTreatmentRepository) Update(ctx context.Context, treatment *model.AppliedTreatment) error {
	_, err := r.db.NewUpdate().Model(treatment).Where("id = ?", treatment.ID).Exec(ctx)
	return err
}

func (r *AppliedTreatmentRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.AppliedTreatment)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
