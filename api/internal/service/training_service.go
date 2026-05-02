package service

import (
	"context"
	"errors"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type TrainingService struct {
	repo     *repository.TrainingRepository
	roleRepo *repository.RoleRepository
	uow      repository.UnitOfWork
}

func NewTrainingService(
	repo *repository.TrainingRepository,
	roleRepo *repository.RoleRepository,
	uow repository.UnitOfWork,
) *TrainingService {
	return &TrainingService{repo: repo, roleRepo: roleRepo, uow: uow}
}

type VolunteerProgressResponse struct {
	Phases     []model.TrainingPhase              `json:"phases"`
	Progress   []model.VolunteerTrainingProgress  `json:"progress"`
	Total      int                                `json:"total"`
	Completed  int                                `json:"completed"`
	CanPromote bool                               `json:"canPromote"`
}

type VolunteerWithProgress struct {
	model.Volunteer
	Completed int `json:"completed"`
	Total     int `json:"total"`
}

func (s *TrainingService) ListPhases(ctx context.Context) ([]model.TrainingPhase, error) {
	return s.repo.GetAllPhases(ctx)
}

func (s *TrainingService) ListInTrainingVolunteers(ctx context.Context, volunteerRepo *repository.VolunteerRepository) ([]VolunteerWithProgress, error) {
	volunteers, err := volunteerRepo.GetAll(ctx, "", "in_training")
	if err != nil {
		return nil, err
	}

	totalRequired, err := s.repo.GetTotalRequiredCount(ctx)
	if err != nil {
		return nil, err
	}

	ids := make([]int64, len(volunteers))
	for i, v := range volunteers {
		ids[i] = v.ID
	}

	counts, err := s.repo.GetProgressCountsForVolunteers(ctx, ids)
	if err != nil {
		return nil, err
	}

	countMap := make(map[int64]int, len(counts))
	for _, c := range counts {
		countMap[c.VolunteerFK] = c.Completed
	}

	result := make([]VolunteerWithProgress, len(volunteers))
	for i, v := range volunteers {
		result[i] = VolunteerWithProgress{
			Volunteer: v,
			Completed: countMap[v.ID],
			Total:     totalRequired,
		}
	}
	return result, nil
}

func (s *TrainingService) GetVolunteerProgress(ctx context.Context, volunteerID int64) (*VolunteerProgressResponse, error) {
	phases, err := s.repo.GetAllPhases(ctx)
	if err != nil {
		return nil, err
	}

	progress, err := s.repo.GetProgressByVolunteerID(ctx, volunteerID)
	if err != nil {
		return nil, err
	}

	totalRequired, err := s.repo.GetTotalRequiredCount(ctx)
	if err != nil {
		return nil, err
	}

	completedRequired, err := s.repo.GetCompletedRequiredCount(ctx, volunteerID)
	if err != nil {
		return nil, err
	}

	return &VolunteerProgressResponse{
		Phases:     phases,
		Progress:   progress,
		Total:      totalRequired,
		Completed:  completedRequired,
		CanPromote: completedRequired >= totalRequired && totalRequired > 0,
	}, nil
}

func (s *TrainingService) MarkPhaseComplete(ctx context.Context, volunteerID int64, phaseID int16, completedByID int64, notes string) (*model.VolunteerTrainingProgress, error) {
	p := &model.VolunteerTrainingProgress{
		VolunteerFK:   volunteerID,
		PhaseFK:       phaseID,
		Notes:         notes,
		CompletedByFK: completedByID,
	}
	if err := s.repo.MarkPhaseComplete(ctx, p); err != nil {
		return nil, err
	}
	return p, nil
}

func (s *TrainingService) UnmarkPhaseComplete(ctx context.Context, volunteerID int64, phaseID int16) error {
	return s.repo.UnmarkPhaseComplete(ctx, volunteerID, phaseID)
}

func (s *TrainingService) CreatePhase(ctx context.Context, name, description string, required bool) (*model.TrainingPhase, error) {
	maxOrder, err := s.repo.GetMaxDisplayOrder(ctx)
	if err != nil {
		return nil, err
	}
	phase := &model.TrainingPhase{
		Name:         name,
		Description:  description,
		Required:     required,
		DisplayOrder: maxOrder + 1,
	}
	if err := s.repo.CreatePhase(ctx, phase); err != nil {
		return nil, err
	}
	return phase, nil
}

func (s *TrainingService) UpdatePhase(ctx context.Context, id int16, name, description string, required bool) (*model.TrainingPhase, error) {
	phase := &model.TrainingPhase{
		ID:          id,
		Name:        name,
		Description: description,
		Required:    required,
	}
	if err := s.repo.UpdatePhase(ctx, phase); err != nil {
		return nil, err
	}
	return phase, nil
}

func (s *TrainingService) DeletePhase(ctx context.Context, id int16) error {
	return s.repo.DeletePhase(ctx, id)
}

func (s *TrainingService) ReorderPhases(ctx context.Context, orders []repository.PhaseOrder) error {
	return s.repo.BulkUpdateDisplayOrder(ctx, orders)
}

func (s *TrainingService) PromoteVolunteer(ctx context.Context, volunteerID int64, userFK int64) error {
	totalRequired, err := s.repo.GetTotalRequiredCount(ctx)
	if err != nil {
		return err
	}
	completedRequired, err := s.repo.GetCompletedRequiredCount(ctx, volunteerID)
	if err != nil {
		return err
	}
	if completedRequired < totalRequired {
		return errors.New("no se completaron todas las fases obligatorias")
	}

	inTrainingRole, err := s.roleRepo.GetByName(ctx, "volunteer_in_training")
	if err != nil {
		return err
	}
	volunteerRole, err := s.roleRepo.GetByName(ctx, "volunteer")
	if err != nil {
		return err
	}

	tx, err := s.uow.Begin()
	if err != nil {
		return err
	}

	if err := tx.Volunteers().UpdateStatus(ctx, volunteerID, "active"); err != nil {
		tx.Rollback()
		return err
	}
	if err := tx.Roles().RemoveRole(ctx, userFK, inTrainingRole.ID); err != nil {
		tx.Rollback()
		return err
	}
	if err := tx.Roles().AssignRole(ctx, userFK, volunteerRole.ID); err != nil {
		tx.Rollback()
		return err
	}
	return tx.Commit()
}
