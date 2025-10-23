package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type ReportService struct {
	repo *repository.ReportRepository
}

func NewReportService(repo *repository.ReportRepository) *ReportService {
	return &ReportService{repo: repo}
}

func (s *ReportService) ListReports(ctx context.Context) ([]model.Report, error) {
	return s.repo.GetAll(ctx)
}

func (s *ReportService) CreateReport(ctx context.Context, report *model.Report) error {
	return s.repo.Create(ctx, report)
}

func (s *ReportService) GetReportByID(ctx context.Context, id int64) (*model.Report, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *ReportService) GetReportByReportNumber(ctx context.Context, reportNumber string) (*model.Report, error) {
	return s.repo.GetByReportNumber(ctx, reportNumber)
}

func (s *ReportService) GetReportByEmergencyID(ctx context.Context, emergencyID int64) (*model.Report, error) {
	return s.repo.GetByEmergencyID(ctx, emergencyID)
}

func (s *ReportService) UpdateReport(ctx context.Context, report *model.Report) error {
	return s.repo.Update(ctx, report)
}

func (s *ReportService) DeleteReport(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
