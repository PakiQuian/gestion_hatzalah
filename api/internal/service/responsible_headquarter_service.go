package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type ResponsibleHeadquarterService struct {
	repo *repository.ResponsibleHeadquarterRepository
}

func NewResponsibleHeadquarterService(repo *repository.ResponsibleHeadquarterRepository) *ResponsibleHeadquarterService {
	return &ResponsibleHeadquarterService{repo: repo}
}

func (s *ResponsibleHeadquarterService) GetByHeadquarterFK(ctx context.Context, headquarterFK int64) ([]model.ResponsibleHeadquarter, error) {
	return s.repo.GetByHeadquarterFK(ctx, headquarterFK)
}

func (s *ResponsibleHeadquarterService) Create(ctx context.Context, item *model.ResponsibleHeadquarter) error {
	return s.repo.Create(ctx, item)
}

func (s *ResponsibleHeadquarterService) Delete(ctx context.Context, userFK, headquarterFK int64) error {
	return s.repo.Delete(ctx, userFK, headquarterFK)
}
