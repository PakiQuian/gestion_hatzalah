package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type InstitutionService struct {
	repo *repository.InstitutionRepository
}

func NewInstitutionService(repo *repository.InstitutionRepository) *InstitutionService {
	return &InstitutionService{repo: repo}
}

func (s *InstitutionService) ListInstitutions(ctx context.Context) ([]model.Institution, error) {
	return s.repo.GetAll(ctx)
}

func (s *InstitutionService) CreateInstitution(ctx context.Context, institution *model.Institution) error {
	return s.repo.Create(ctx, institution)
}

func (s *InstitutionService) GetInstitutionByID(ctx context.Context, id int64) (*model.Institution, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *InstitutionService) GetInstitutionByName(ctx context.Context, name string) (*model.Institution, error) {
	return s.repo.GetByName(ctx, name)
}

func (s *InstitutionService) GetInstitutionsByAddress(ctx context.Context, address string) ([]model.Institution, error) {
	return s.repo.GetByAddress(ctx, address)
}

func (s *InstitutionService) UpdateInstitution(ctx context.Context, institution *model.Institution) error {
	return s.repo.Update(ctx, institution)
}

func (s *InstitutionService) DeleteInstitution(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
