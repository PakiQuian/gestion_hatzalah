package service

import (
	"context"
	"fmt"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type VolunteersXEmergencyService struct {
	repo          *repository.VolunteersXEmergencyRepository
	volunteerRepo *repository.VolunteerRepository
}

func NewVolunteersXEmergencyService(
	repo *repository.VolunteersXEmergencyRepository,
	volunteerRepo *repository.VolunteerRepository,
) *VolunteersXEmergencyService {
	return &VolunteersXEmergencyService{repo: repo, volunteerRepo: volunteerRepo}
}

func (s *VolunteersXEmergencyService) ListVolunteersXEmergency(ctx context.Context) ([]model.VolunteersXEmergency, error) {
	return s.repo.GetAll(ctx)
}

func (s *VolunteersXEmergencyService) CreateVolunteersXEmergency(ctx context.Context, vxe *model.VolunteersXEmergency) error {
	volunteer, err := s.volunteerRepo.GetByID(ctx, vxe.VolunteerFK)
	if err != nil {
		return fmt.Errorf("volunteer %d not found: %w", vxe.VolunteerFK, err)
	}

	if volunteer.Status == "in_training" {
		statuses, err := s.repo.GetAssignedVolunteerStatuses(ctx, vxe.EmergencyFK)
		if err != nil {
			return fmt.Errorf("failed to check emergency assignments: %w", err)
		}
		hasActive := false
		for _, s := range statuses {
			if s == "active" {
				hasActive = true
				break
			}
		}
		if !hasActive {
			return fmt.Errorf("at least one active volunteer must be assigned before adding a volunteer in training")
		}
	}

	return s.repo.Create(ctx, vxe)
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
