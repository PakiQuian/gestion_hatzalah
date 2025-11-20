package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type AppliedTreatmentService struct {
	repo *repository.AppliedTreatmentRepository
}

func NewAppliedTreatmentService(repo *repository.AppliedTreatmentRepository) *AppliedTreatmentService {
	return &AppliedTreatmentService{repo: repo}
}

func (s *AppliedTreatmentService) ListAppliedTreatments(ctx context.Context) ([]model.AppliedTreatment, error) {
	return s.repo.GetAll(ctx)
}

func (s *AppliedTreatmentService) CreateAppliedTreatment(ctx context.Context, treatment *model.AppliedTreatment) error {
	return s.repo.Create(ctx, treatment)
}

func (s *AppliedTreatmentService) GetAppliedTreatmentByID(ctx context.Context, id int64) (*model.AppliedTreatment, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *AppliedTreatmentService) GetAppliedTreatmentsByReportFK(ctx context.Context, reportFK int64) ([]model.AppliedTreatment, error) {
	return s.repo.GetByReportFK(ctx, reportFK)
}

func (s *AppliedTreatmentService) GetAppliedTreatmentsByTreatmentType(ctx context.Context, treatmentType string) ([]model.AppliedTreatment, error) {
	return s.repo.GetByTreatmentType(ctx, treatmentType)
}

func (s *AppliedTreatmentService) UpdateAppliedTreatment(ctx context.Context, treatment *model.AppliedTreatment) error {
	return s.repo.Update(ctx, treatment)
}

func (s *AppliedTreatmentService) DeleteAppliedTreatment(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
