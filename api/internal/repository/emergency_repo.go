package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type EmergencyRepository struct {
	db bun.IDB
}

func NewEmergencyRepository(db bun.IDB) *EmergencyRepository {
	return &EmergencyRepository{db: db}
}

func (r *EmergencyRepository) GetAll(ctx context.Context, search string) ([]model.Emergency, error) {
	emergencies := make([]model.Emergency, 0)
	query := r.db.NewSelect().
		Model(&emergencies).
		Relation("Report")

	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.WhereGroup(" AND ", func(q *bun.SelectQuery) *bun.SelectQuery {
			return q.
				Where("LOWER(e.address) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(e.patient_name) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(e.patient_lastname) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(e.patient_dni) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(e.call_reason) LIKE LOWER(?)", searchPattern)
		})
	}

	err := query.Scan(ctx)
	return emergencies, err
}

func (r *EmergencyRepository) Create(ctx context.Context, emergency *model.Emergency) error {
	_, err := r.db.NewInsert().Model(emergency).Exec(ctx)
	return err
}

func (r *EmergencyRepository) GetByID(ctx context.Context, id int64) (*model.Emergency, error) {
	var emergency model.Emergency
	err := r.db.NewSelect().
		Model(&emergency).
		Relation("Report").
		Where("e.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &emergency, nil
}

func (r *EmergencyRepository) GetByReportFK(ctx context.Context, reportFK int64) (*model.Emergency, error) {
	var emergency model.Emergency
	err := r.db.NewSelect().
		Model(&emergency).
		Relation("Report").
		Where("e.report_fk = ?", reportFK).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &emergency, nil
}

func (r *EmergencyRepository) GetByPatientDNI(ctx context.Context, patientDNI string) ([]model.Emergency, error) {
	var emergencies []model.Emergency
	err := r.db.NewSelect().
		Model(&emergencies).
		Relation("Report").
		Where("e.patient_dni = ?", patientDNI).
		Scan(ctx)
	return emergencies, err
}

func (r *EmergencyRepository) GetByDateRange(ctx context.Context, startDate, endDate string) ([]model.Emergency, error) {
	var emergencies []model.Emergency
	err := r.db.NewSelect().
		Model(&emergencies).
		Relation("Report").
		Where("e.datetime >= ? AND e.datetime <= ?", startDate, endDate).
		Scan(ctx)
	return emergencies, err
}

func (r *EmergencyRepository) Update(ctx context.Context, emergency *model.Emergency) error {
	_, err := r.db.NewUpdate().
		Model(emergency).
		Column("address", "call_reason", "triage_level", "arrival_datetime", "end_service_datetime",
			"patient_name", "patient_lastname", "patient_age", "patient_dni", "patient_sex", "patient_phone",
			"active", "report_fk", "updated_at").
		Where("id = ?", emergency.ID).
		Exec(ctx)
	return err
}

func (r *EmergencyRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.Emergency)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}

func (r *EmergencyRepository) GetActive(ctx context.Context) ([]model.Emergency, error) {
	emergencies := make([]model.Emergency, 0)
	err := r.db.NewSelect().
		Model(&emergencies).
		Relation("Report").
		Where("e.active = ?", true).
		Order("e.triage_level ASC", "e.datetime ASC").
		Scan(ctx)
	return emergencies, err
}

func (r *EmergencyRepository) GetActiveByUserID(ctx context.Context, userID int64) ([]model.Emergency, error) {
	emergencies := make([]model.Emergency, 0)
	err := r.db.NewSelect().
		Model(&emergencies).
		Relation("Report").
		Join("JOIN volunteers_x_emergencies vxe ON e.id = vxe.emergency_fk").
		Join("JOIN volunteers v ON vxe.volunteer_fk = v.id").
		Where("v.user_fk = ? AND e.active = ?", userID, true).
		Order("e.triage_level ASC", "e.datetime ASC").
		Scan(ctx)
	return emergencies, err
}
