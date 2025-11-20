package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type VitalSignsService struct {
	repo *repository.VitalSignsRepository
}

func NewVitalSignsService(repo *repository.VitalSignsRepository) *VitalSignsService {
	return &VitalSignsService{repo: repo}
}

func (s *VitalSignsService) ListVitalSigns(ctx context.Context) ([]model.VitalSign, error) {
	return s.repo.GetAll(ctx)
}

func (s *VitalSignsService) CreateVitalSigns(ctx context.Context, vitalSigns *model.VitalSign) error {
	return s.repo.Create(ctx, vitalSigns)
}

func (s *VitalSignsService) GetVitalSignsByID(ctx context.Context, id int64) (*model.VitalSign, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *VitalSignsService) GetVitalSignsByReportFK(ctx context.Context, reportFK int64) ([]model.VitalSign, error) {
	return s.repo.GetByReportFK(ctx, reportFK)
}

func (s *VitalSignsService) GetVitalSignsByReportFKAndTime(ctx context.Context, reportFK int64, recordTime string) (*model.VitalSign, error) {
	return s.repo.GetByReportFKAndTime(ctx, reportFK, recordTime)
}

func (s *VitalSignsService) GetVitalSignsByAVPUScale(ctx context.Context, avpuScale string) ([]model.VitalSign, error) {
	return s.repo.GetByAVPUScale(ctx, avpuScale)
}

func (s *VitalSignsService) UpdateVitalSigns(ctx context.Context, vitalSigns *model.VitalSign) error {
	return s.repo.Update(ctx, vitalSigns)
}

func (s *VitalSignsService) DeleteVitalSigns(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
