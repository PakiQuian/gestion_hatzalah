package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type HeadquartersService struct {
	repo *repository.HeadquartersRepository
}

func NewHeadquartersService(repo *repository.HeadquartersRepository) *HeadquartersService {
	return &HeadquartersService{repo: repo}
}

func (s *HeadquartersService) ListHeadquarters(ctx context.Context) ([]model.Headquarters, error) {
	return s.repo.GetAll(ctx)
}

func (s *HeadquartersService) CreateHeadquarters(ctx context.Context, headquarters *model.Headquarters) error {
	return s.repo.Create(ctx, headquarters)
}

func (s *HeadquartersService) GetHeadquartersByID(ctx context.Context, id int64) (*model.Headquarters, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *HeadquartersService) GetHeadquartersByName(ctx context.Context, name string) (*model.Headquarters, error) {
	return s.repo.GetByName(ctx, name)
}

func (s *HeadquartersService) GetHeadquartersByAddress(ctx context.Context, address string) ([]model.Headquarters, error) {
	return s.repo.GetByAddress(ctx, address)
}

func (s *HeadquartersService) UpdateHeadquarters(ctx context.Context, headquarters *model.Headquarters) error {
	return s.repo.Update(ctx, headquarters)
}

func (s *HeadquartersService) DeleteHeadquarters(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
