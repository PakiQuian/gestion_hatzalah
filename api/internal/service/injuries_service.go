package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type InjuriesService struct {
	repo *repository.InjuriesRepository
}

func NewInjuriesService(repo *repository.InjuriesRepository) *InjuriesService {
	return &InjuriesService{repo: repo}
}

func (s *InjuriesService) ListInjuries(ctx context.Context) ([]model.Injuries, error) {
	return s.repo.GetAll(ctx)
}

func (s *InjuriesService) CreateInjuries(ctx context.Context, injuries *model.Injuries) error {
	return s.repo.Create(ctx, injuries)
}

func (s *InjuriesService) GetInjuriesByID(ctx context.Context, id int64) (*model.Injuries, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *InjuriesService) GetInjuriesByReportFK(ctx context.Context, reportFK int64) ([]model.Injuries, error) {
	return s.repo.GetByReportFK(ctx, reportFK)
}

func (s *InjuriesService) GetInjuriesByInjuryType(ctx context.Context, injuryType string) ([]model.Injuries, error) {
	return s.repo.GetByInjuryType(ctx, injuryType)
}

func (s *InjuriesService) GetInjuriesByLocation(ctx context.Context, location string) ([]model.Injuries, error) {
	return s.repo.GetByLocation(ctx, location)
}

func (s *InjuriesService) UpdateInjuries(ctx context.Context, injuries *model.Injuries) error {
	return s.repo.Update(ctx, injuries)
}

func (s *InjuriesService) DeleteInjuries(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
