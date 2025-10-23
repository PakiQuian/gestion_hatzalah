package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type VolunteerService struct {
	repo *repository.VolunteerRepository
}

func NewVolunteerService(repo *repository.VolunteerRepository) *VolunteerService {
	return &VolunteerService{repo: repo}
}

func (s *VolunteerService) ListVolunteers(ctx context.Context) ([]model.Volunteer, error) {
	return s.repo.GetAll(ctx)
}

func (s *VolunteerService) CreateVolunteer(ctx context.Context, volunteer *model.Volunteer) error {
	return s.repo.Create(ctx, volunteer)
}

func (s *VolunteerService) GetVolunteerByID(ctx context.Context, id int64) (*model.Volunteer, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *VolunteerService) GetVolunteerByVolunteerNumber(ctx context.Context, volunteerNumber string) (*model.Volunteer, error) {
	return s.repo.GetByVolunteerNumber(ctx, volunteerNumber)
}

func (s *VolunteerService) GetVolunteerByUserFK(ctx context.Context, userFK int64) (*model.Volunteer, error) {
	return s.repo.GetByUserFK(ctx, userFK)
}

func (s *VolunteerService) UpdateVolunteer(ctx context.Context, volunteer *model.Volunteer) error {
	return s.repo.Update(ctx, volunteer)
}

func (s *VolunteerService) DeleteVolunteer(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
