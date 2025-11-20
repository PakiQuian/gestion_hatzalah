package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type VolunteersXEmergencyService struct {
	repo *repository.VolunteersXEmergencyRepository
}

func NewVolunteersXEmergencyService(repo *repository.VolunteersXEmergencyRepository) *VolunteersXEmergencyService {
	return &VolunteersXEmergencyService{repo: repo}
}

func (s *VolunteersXEmergencyService) ListVolunteersXEmergency(ctx context.Context) ([]model.VolunteersXEmergency, error) {
	return s.repo.GetAll(ctx)
}

func (s *VolunteersXEmergencyService) CreateVolunteersXEmergency(ctx context.Context, volunteersXEmergency *model.VolunteersXEmergency) error {
	return s.repo.Create(ctx, volunteersXEmergency)
}

func (s *VolunteersXEmergencyService) GetVolunteersXEmergencyByVolunteerFK(ctx context.Context, volunteerFK int64) ([]model.VolunteersXEmergency, error) {
	return s.repo.GetByVolunteerFK(ctx, volunteerFK)
}

func (s *VolunteersXEmergencyService) GetVolunteersXEmergencyByEmergencyFK(ctx context.Context, emergencyFK int64) ([]model.VolunteersXEmergency, error) {
	return s.repo.GetByEmergencyFK(ctx, emergencyFK)
}

func (s *VolunteersXEmergencyService) GetVolunteersXEmergencyByVolunteerAndEmergency(ctx context.Context, volunteerFK, emergencyFK int64) (*model.VolunteersXEmergency, error) {
	return s.repo.GetByVolunteerAndEmergency(ctx, volunteerFK, emergencyFK)
}

func (s *VolunteersXEmergencyService) DeleteVolunteersXEmergency(ctx context.Context, volunteerFK, emergencyFK int64) error {
	return s.repo.Delete(ctx, volunteerFK, emergencyFK)
}
