package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type VitalSignsRepository struct {
	db bun.IDB
}

func NewVitalSignsRepository(db bun.IDB) *VitalSignsRepository {
	return &VitalSignsRepository{db: db}
}

func (r *VitalSignsRepository) GetAll(ctx context.Context) ([]model.VitalSign, error) {
	var vitalSigns []model.VitalSign
	err := r.db.NewSelect().
		Model(&vitalSigns).
		Relation("Report").
		Scan(ctx)
	return vitalSigns, err
}

func (r *VitalSignsRepository) Create(ctx context.Context, vitalSigns *model.VitalSign) error {
	_, err := r.db.NewInsert().Model(vitalSigns).Exec(ctx)
	return err
}

func (r *VitalSignsRepository) GetByID(ctx context.Context, id int64) (*model.VitalSign, error) {
	var vitalSigns model.VitalSign
	err := r.db.NewSelect().
		Model(&vitalSigns).
		Relation("Report").
		Where("vs.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &vitalSigns, nil
}

func (r *VitalSignsRepository) GetByReportFK(ctx context.Context, reportFK int64) ([]model.VitalSign, error) {
	var vitalSigns []model.VitalSign
	err := r.db.NewSelect().
		Model(&vitalSigns).
		Relation("Report").
		Where("vs.report_fk = ?", reportFK).
		Order("vs.record_time ASC").
		Scan(ctx)
	return vitalSigns, err
}

func (r *VitalSignsRepository) GetByReportFKAndTime(ctx context.Context, reportFK int64, recordTime string) (*model.VitalSign, error) {
	var vitalSigns model.VitalSign
	err := r.db.NewSelect().
		Model(&vitalSigns).
		Relation("Report").
		Where("vs.report_fk = ? AND vs.record_time = ?", reportFK, recordTime).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &vitalSigns, nil
}

func (r *VitalSignsRepository) GetByAVPUScale(ctx context.Context, avpuScale string) ([]model.VitalSign, error) {
	var vitalSigns []model.VitalSign
	err := r.db.NewSelect().
		Model(&vitalSigns).
		Relation("Report").
		Where("vs.avpu_scale = ?", avpuScale).
		Scan(ctx)
	return vitalSigns, err
}

func (r *VitalSignsRepository) Update(ctx context.Context, vitalSigns *model.VitalSign) error {
	_, err := r.db.NewUpdate().Model(vitalSigns).Where("id = ?", vitalSigns.ID).Exec(ctx)
	return err
}

func (r *VitalSignsRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.VitalSign)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
