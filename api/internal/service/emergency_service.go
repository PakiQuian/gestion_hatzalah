package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type EmergencyService struct {
	repo *repository.EmergencyRepository
}

func NewEmergencyService(repo *repository.EmergencyRepository) *EmergencyService {
	return &EmergencyService{repo: repo}
}

func (s *EmergencyService) ListEmergencies(ctx context.Context) ([]model.Emergency, error) {
	return s.repo.GetAll(ctx)
}

func (s *EmergencyService) CreateEmergency(ctx context.Context, emergency *model.Emergency) error {
	return s.repo.Create(ctx, emergency)
}

func (s *EmergencyService) GetEmergencyByID(ctx context.Context, id int64) (*model.Emergency, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *EmergencyService) GetEmergencyByReportFK(ctx context.Context, reportFK int64) (*model.Emergency, error) {
	return s.repo.GetByReportFK(ctx, reportFK)
}

func (s *EmergencyService) GetEmergenciesByPatientDNI(ctx context.Context, patientDNI string) ([]model.Emergency, error) {
	return s.repo.GetByPatientDNI(ctx, patientDNI)
}

func (s *EmergencyService) GetEmergenciesByDateRange(ctx context.Context, startDate, endDate string) ([]model.Emergency, error) {
	return s.repo.GetByDateRange(ctx, startDate, endDate)
}

func (s *EmergencyService) UpdateEmergency(ctx context.Context, emergency *model.Emergency) error {
	return s.repo.Update(ctx, emergency)
}

func (s *EmergencyService) DeleteEmergency(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
