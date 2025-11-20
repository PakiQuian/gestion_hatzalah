package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type GlasgowComaScaleService struct {
	repo *repository.GlasgowComaScaleRepository
}

func NewGlasgowComaScaleService(repo *repository.GlasgowComaScaleRepository) *GlasgowComaScaleService {
	return &GlasgowComaScaleService{repo: repo}
}

func (s *GlasgowComaScaleService) ListGlasgowComaScales(ctx context.Context) ([]model.GlasgowComaScale, error) {
	return s.repo.GetAll(ctx)
}

func (s *GlasgowComaScaleService) CreateGlasgowComaScale(ctx context.Context, scale *model.GlasgowComaScale) error {
	return s.repo.Create(ctx, scale)
}

func (s *GlasgowComaScaleService) GetGlasgowComaScaleByID(ctx context.Context, id int64) (*model.GlasgowComaScale, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *GlasgowComaScaleService) GetGlasgowComaScalesByReportFK(ctx context.Context, reportFK int64) ([]model.GlasgowComaScale, error) {
	return s.repo.GetByReportFK(ctx, reportFK)
}

func (s *GlasgowComaScaleService) GetGlasgowComaScaleByReportFKAndTime(ctx context.Context, reportFK int64, recordTime string) (*model.GlasgowComaScale, error) {
	return s.repo.GetByReportFKAndTime(ctx, reportFK, recordTime)
}

func (s *GlasgowComaScaleService) UpdateGlasgowComaScale(ctx context.Context, scale *model.GlasgowComaScale) error {
	return s.repo.Update(ctx, scale)
}

func (s *GlasgowComaScaleService) DeleteGlasgowComaScale(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
