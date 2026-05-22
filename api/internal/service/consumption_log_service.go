package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type ConsumptionLogService struct {
	repo *repository.ConsumptionLogRepository
}

func NewConsumptionLogService(repo *repository.ConsumptionLogRepository) *ConsumptionLogService {
	return &ConsumptionLogService{repo: repo}
}

func (s *ConsumptionLogService) ListConsumptionLogs(ctx context.Context) ([]model.ConsumptionLog, error) {
	return s.repo.GetAll(ctx)
}

func (s *ConsumptionLogService) CreateConsumptionLog(ctx context.Context, log *model.ConsumptionLog) error {
	return s.repo.Create(ctx, log)
}

func (s *ConsumptionLogService) GetConsumptionLogByID(ctx context.Context, id int64) (*model.ConsumptionLog, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *ConsumptionLogService) GetConsumptionLogsByInstanceFK(ctx context.Context, instanceFK int64) ([]model.ConsumptionLog, error) {
	return s.repo.GetByInstanceFK(ctx, instanceFK)
}

func (s *ConsumptionLogService) GetConsumptionLogsByVolunteerFK(ctx context.Context, volunteerFK int64) ([]model.ConsumptionLog, error) {
	return s.repo.GetByVolunteerFK(ctx, volunteerFK)
}

func (s *ConsumptionLogService) GetConsumptionLogsByReportFK(ctx context.Context, reportFK int64) ([]model.ConsumptionLog, error) {
	return s.repo.GetByReportFK(ctx, reportFK)
}

func (s *ConsumptionLogService) GetConsumptionLogsByDateRange(ctx context.Context, startDate, endDate string) ([]model.ConsumptionLog, error) {
	return s.repo.GetByDateRange(ctx, startDate, endDate)
}

func (s *ConsumptionLogService) GetTotalConsumptionByInstance(ctx context.Context, instanceFK int64) (float64, error) {
	return s.repo.GetTotalConsumptionByInstance(ctx, instanceFK)
}

func (s *ConsumptionLogService) UpdateConsumptionLog(ctx context.Context, log *model.ConsumptionLog) error {
	return s.repo.Update(ctx, log)
}

func (s *ConsumptionLogService) DeleteConsumptionLog(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
