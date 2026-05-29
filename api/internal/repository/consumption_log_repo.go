package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type ConsumptionLogRepository struct {
	db bun.IDB
}

func NewConsumptionLogRepository(db bun.IDB) *ConsumptionLogRepository {
	return &ConsumptionLogRepository{db: db}
}

func (r *ConsumptionLogRepository) GetAll(ctx context.Context) ([]model.ConsumptionLog, error) {
	var logs []model.ConsumptionLog
	err := r.db.NewSelect().
		Model(&logs).
		Relation("Instance").
		Relation("Instance.Item").
		Relation("Volunteer").
		Relation("Report").
		Scan(ctx)
	return logs, err
}

func (r *ConsumptionLogRepository) Create(ctx context.Context, log *model.ConsumptionLog) error {
	_, err := r.db.NewInsert().Model(log).Exec(ctx)
	return err
}

func (r *ConsumptionLogRepository) GetByID(ctx context.Context, id int64) (*model.ConsumptionLog, error) {
	var log model.ConsumptionLog
	err := r.db.NewSelect().
		Model(&log).
		Relation("Instance").
		Relation("Instance.Item").
		Relation("Volunteer").
		Relation("Report").
		Where("cl.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &log, nil
}

func (r *ConsumptionLogRepository) GetByInstanceFK(ctx context.Context, instanceFK int64) ([]model.ConsumptionLog, error) {
	var logs []model.ConsumptionLog
	err := r.db.NewSelect().
		Model(&logs).
		Relation("Instance").
		Relation("Instance.Item").
		Relation("Volunteer").
		Relation("Report").
		Where("cl.instance_fk = ?", instanceFK).
		Order("cl.consumption_date DESC").
		Scan(ctx)
	return logs, err
}

func (r *ConsumptionLogRepository) GetByVolunteerFK(ctx context.Context, volunteerFK int64) ([]model.ConsumptionLog, error) {
	var logs []model.ConsumptionLog
	err := r.db.NewSelect().
		Model(&logs).
		Relation("Instance").
		Relation("Instance.Item").
		Relation("Volunteer").
		Relation("Report").
		Where("cl.volunteer_fk = ?", volunteerFK).
		Order("cl.consumption_date DESC").
		Scan(ctx)
	return logs, err
}

func (r *ConsumptionLogRepository) GetByReportFK(ctx context.Context, reportFK int64) ([]model.ConsumptionLog, error) {
	var logs []model.ConsumptionLog
	err := r.db.NewSelect().
		Model(&logs).
		Relation("Instance").
		Relation("Instance.Item").
		Relation("Volunteer").
		Relation("Report").
		Where("cl.report_fk = ?", reportFK).
		Order("cl.consumption_date DESC").
		Scan(ctx)
	return logs, err
}

func (r *ConsumptionLogRepository) GetByDateRange(ctx context.Context, startDate, endDate string) ([]model.ConsumptionLog, error) {
	var logs []model.ConsumptionLog
	err := r.db.NewSelect().
		Model(&logs).
		Relation("Instance").
		Relation("Instance.Item").
		Relation("Volunteer").
		Relation("Report").
		Where("cl.consumption_date >= ? AND cl.consumption_date <= ?", startDate, endDate).
		Order("cl.consumption_date DESC").
		Scan(ctx)
	return logs, err
}

func (r *ConsumptionLogRepository) GetTotalConsumptionByInstance(ctx context.Context, instanceFK int64) (float64, error) {
	var total float64
	err := r.db.NewSelect().
		Model((*model.ConsumptionLog)(nil)).
		ColumnExpr("COALESCE(SUM(quantity_consumed), 0)").
		Where("instance_fk = ?", instanceFK).
		Scan(ctx, &total)
	return total, err
}

func (r *ConsumptionLogRepository) Update(ctx context.Context, log *model.ConsumptionLog) error {
	_, err := r.db.NewUpdate().Model(log).Where("id = ?", log.ID).Exec(ctx)
	return err
}

func (r *ConsumptionLogRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.ConsumptionLog)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
