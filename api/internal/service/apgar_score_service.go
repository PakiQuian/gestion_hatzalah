package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type ApgarScoreService struct {
	repo *repository.ApgarScoreRepository
}

func NewApgarScoreService(repo *repository.ApgarScoreRepository) *ApgarScoreService {
	return &ApgarScoreService{repo: repo}
}

func (s *ApgarScoreService) ListApgarScores(ctx context.Context) ([]model.ApgarScore, error) {
	return s.repo.GetAll(ctx)
}

func (s *ApgarScoreService) CreateApgarScore(ctx context.Context, apgarScore *model.ApgarScore) error {
	return s.repo.Create(ctx, apgarScore)
}

func (s *ApgarScoreService) GetApgarScoreByID(ctx context.Context, id int64) (*model.ApgarScore, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *ApgarScoreService) GetApgarScoresByReportFK(ctx context.Context, reportFK int64) ([]model.ApgarScore, error) {
	return s.repo.GetByReportFK(ctx, reportFK)
}

func (s *ApgarScoreService) GetApgarScoreByReportFKAndMinute(ctx context.Context, reportFK int64, scoreMinute int) (*model.ApgarScore, error) {
	return s.repo.GetByReportFKAndMinute(ctx, reportFK, scoreMinute)
}

func (s *ApgarScoreService) UpdateApgarScore(ctx context.Context, apgarScore *model.ApgarScore) error {
	return s.repo.Update(ctx, apgarScore)
}

func (s *ApgarScoreService) DeleteApgarScore(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
