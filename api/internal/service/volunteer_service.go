package service

import (
	"context"
	"time"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/security"
)

type VolunteerService struct {
	repo *repository.VolunteerRepository
	uow  repository.UnitOfWork
}

func NewVolunteerService(repo *repository.VolunteerRepository, uow repository.UnitOfWork) *VolunteerService {
	return &VolunteerService{
		repo: repo,
		uow:  uow,
	}
}

func (s *VolunteerService) ListVolunteers(ctx context.Context, search string, status string) ([]model.Volunteer, error) {
	return s.repo.GetAll(ctx, search, status)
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

// CreateFullVolunteer creates a user and a volunteer in a single transaction.
func (s *VolunteerService) CreateFullVolunteer(ctx context.Context, user *model.User, volunteer *model.Volunteer) error {
	tx, err := s.uow.Begin()
	if err != nil {
		return err
	}

	// Hash the password before creating the user
	hashedPassword, err := security.HashPassword(user.Password, security.DefaultParams)
	if err != nil {
		tx.Rollback()
		return err
	}
	user.Password = hashedPassword

	// Create the user first
	if err := tx.Users().Create(ctx, user); err != nil {
		tx.Rollback()
		return err
	}

	// Set the user FK on the volunteer
	volunteer.UserFK = user.ID

	// Set the entry date to current time if not provided
	if volunteer.EntryDate.IsZero() {
		volunteer.EntryDate = time.Now()
	}

	// Create the volunteer
	if err := tx.Volunteers().Create(ctx, volunteer); err != nil {
		tx.Rollback()
		return err
	}

	// Commit the transaction
	return tx.Commit()
}
