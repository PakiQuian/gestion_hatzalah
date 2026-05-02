package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type ResponsibleInstitutionService struct {
	repo *repository.ResponsibleInstitutionRepository
}

func NewResponsibleInstitutionService(repo *repository.ResponsibleInstitutionRepository) *ResponsibleInstitutionService {
	return &ResponsibleInstitutionService{repo: repo}
}

func (s *ResponsibleInstitutionService) GetByInstitutionFK(ctx context.Context, institutionFK int64) ([]model.ResponsibleInstitution, error) {
	return s.repo.GetByInstitutionFK(ctx, institutionFK)
}

func (s *ResponsibleInstitutionService) Create(ctx context.Context, item *model.ResponsibleInstitution) error {
	return s.repo.Create(ctx, item)
}

func (s *ResponsibleInstitutionService) Delete(ctx context.Context, userFK, institutionFK int64) error {
	return s.repo.Delete(ctx, userFK, institutionFK)
}
