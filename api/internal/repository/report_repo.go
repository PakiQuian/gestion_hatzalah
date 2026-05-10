package repository

import (
	"context"
	"gestion-hatzalah/internal/model"
	"time"

	"github.com/uptrace/bun"
)

type ReportRepository struct {
	db bun.IDB
}

func (r *ReportRepository) GetPendingInsumosByUserID(ctx context.Context, userID int64) ([]model.Report, error) {
	reports := make([]model.Report, 0)
	err := r.db.NewSelect().
		Model(&reports).
		Relation("Emergency").
		Relation("VitalSigns").
		Relation("Injuries").
		Relation("AppliedTreatments").
		Relation("GlasgowComaScales").
		Relation("ApgarScores").
		Join("JOIN emergencies e ON r.emergency_fk = e.id").
		Join("JOIN volunteers_x_emergencies vxe ON e.id = vxe.emergency_fk").
		Join("JOIN volunteers v ON vxe.volunteer_fk = v.id").
		Where("v.user_fk = ?", userID).
		Where("r.insumos_completion_status = ?", "pending").
		Scan(ctx)
	return reports, err
}

func (r *ReportRepository) MarkInsumosCompleted(ctx context.Context, reportID int64, completedAt time.Time) error {
	_, err := r.db.NewUpdate().
		Model((*model.Report)(nil)).
		Set("insumos_completion_status = ?", "completed").
		Set("insumos_completed_at = ?", completedAt).
		Where("id = ?", reportID).
		Exec(ctx)
	return err
}

func NewReportRepository(db bun.IDB) *ReportRepository {
	return &ReportRepository{db: db}
}

func (r *ReportRepository) GetAll(ctx context.Context, startDate string, endDate string) ([]model.Report, error) {
	reports := make([]model.Report, 0)
	query := r.db.NewSelect().
		Model(&reports).
		Relation("Emergency").
		Relation("VitalSigns").
		Relation("Injuries").
		Relation("AppliedTreatments").
		Relation("GlasgowComaScales").
		Relation("ApgarScores")

	if startDate != "" {
		query = query.Where("DATE(r.created_at) >= ?", startDate)
	}

	if endDate != "" {
		query = query.Where("DATE(r.created_at) <= ?", endDate)
	}

	err := query.Scan(ctx)
	return reports, err
}

func (r *ReportRepository) Create(ctx context.Context, report *model.Report) error {
	_, err := r.db.NewInsert().Model(report).Exec(ctx)
	return err
}

func (r *ReportRepository) GetByID(ctx context.Context, id int64) (*model.Report, error) {
	var report model.Report
	err := r.db.NewSelect().
		Model(&report).
		Relation("Emergency").
		Relation("VitalSigns").
		Relation("Injuries").
		Relation("AppliedTreatments").
		Relation("GlasgowComaScales").
		Relation("ApgarScores").
		Where("r.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &report, nil
}

func (r *ReportRepository) GetByReportNumber(ctx context.Context, reportNumber string) (*model.Report, error) {
	var report model.Report
	err := r.db.NewSelect().
		Model(&report).
		Relation("Emergency").
		Relation("VitalSigns").
		Relation("Injuries").
		Relation("AppliedTreatments").
		Relation("GlasgowComaScales").
		Relation("ApgarScores").
		Where("r.report_number = ?", reportNumber).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &report, nil
}

func (r *ReportRepository) GetByEmergencyID(ctx context.Context, emergencyID int64) (*model.Report, error) {
	var report model.Report
	err := r.db.NewSelect().
		Model(&report).
		Relation("Emergency").
		Relation("VitalSigns").
		Relation("Injuries").
		Relation("AppliedTreatments").
		Relation("GlasgowComaScales").
		Relation("ApgarScores").
		Where("r.emergency_fk = ?", emergencyID).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &report, nil
}

func (r *ReportRepository) Update(ctx context.Context, report *model.Report) error {
	_, err := r.db.NewUpdate().Model(report).Where("id = ?", report.ID).Exec(ctx)
	return err
}

func (r *ReportRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.Report)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}

func (r *ReportRepository) SetSignatureImagePath(ctx context.Context, id int64, relativePath string) error {
	if relativePath == "" {
		_, err := r.db.NewUpdate().Model((*model.Report)(nil)).Set("signature_image_path = NULL").Where("id = ?", id).Exec(ctx)
		return err
	}
	_, err := r.db.NewUpdate().Model((*model.Report)(nil)).Set("signature_image_path = ?", relativePath).Where("id = ?", id).Exec(ctx)
	return err
}

func (r *ReportRepository) ExistsByEmergencyFK(ctx context.Context, emergencyFK int64) (bool, error) {
	exists, err := r.db.NewSelect().
		Model((*model.Report)(nil)).
		Where("emergency_fk = ?", emergencyFK).
		Exists(ctx)
	return exists, err
}

// ClearEmergencyReportFK nullifies report_fk on the emergency, releasing the report claim.
func (r *ReportRepository) ClearEmergencyReportFK(ctx context.Context, emergencyFK int64) error {
	_, err := r.db.NewUpdate().
		Model((*model.Emergency)(nil)).
		Set("report_fk = NULL").
		Where("id = ?", emergencyFK).
		Exec(ctx)
	return err
}

func (r *ReportRepository) GetByEmergencyFK(ctx context.Context, emergencyFK int64) (*model.Report, error) {
	var report model.Report
	err := r.db.NewSelect().
		Model(&report).
		Where("r.emergency_fk = ?", emergencyFK).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &report, nil
}

// GetByUserID returns reports from emergencies where the user's volunteer was assigned
func (r *ReportRepository) GetByUserID(ctx context.Context, userID int64, startDate string, endDate string) ([]model.Report, error) {
	reports := make([]model.Report, 0)
	query := r.db.NewSelect().
		Model(&reports).
		Relation("Emergency").
		Relation("VitalSigns").
		Relation("Injuries").
		Relation("AppliedTreatments").
		Relation("GlasgowComaScales").
		Relation("ApgarScores").
		Join("JOIN emergencies e ON r.emergency_fk = e.id").
		Join("JOIN volunteers_x_emergencies vxe ON e.id = vxe.emergency_fk").
		Join("JOIN volunteers v ON vxe.volunteer_fk = v.id").
		Where("v.user_fk = ?", userID)

	if startDate != "" {
		query = query.Where("DATE(r.created_at) >= ?", startDate)
	}

	if endDate != "" {
		query = query.Where("DATE(r.created_at) <= ?", endDate)
	}

	err := query.Scan(ctx)
	return reports, err
}
