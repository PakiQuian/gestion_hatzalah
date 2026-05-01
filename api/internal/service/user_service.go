package service

import (
	"context"
	"time"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/security"
)

type UserService struct {
	repo *repository.UserRepository
	uow  repository.UnitOfWork
}

func NewUserService(repo *repository.UserRepository, uow repository.UnitOfWork) *UserService {
	return &UserService{repo: repo, uow: uow}
}

type CreateUserWithRoleParams struct {
	Mail            string
	Password        string
	Name            string
	Lastname        string
	RoleIDs         []int16
	VolunteerNumber string
	EntryDate       time.Time
	IsInTraining    bool
}

func (s *UserService) ListUsers(ctx context.Context) ([]model.UserWithRoles, error) {
	return s.repo.GetAllWithRoles(ctx)
}

func (s *UserService) CreateUser(ctx context.Context, user *model.User) error {
	hashedPassword, err := security.HashPassword(user.Password, security.DefaultParams)
	if err != nil {
		return err
	}
	user.Password = hashedPassword
	return s.repo.Create(ctx, user)
}

func (s *UserService) GetUserByID(ctx context.Context, id int64) (*model.User, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *UserService) UpdateUser(ctx context.Context, user *model.User) error {
	return s.repo.Update(ctx, user)
}

func (s *UserService) DeleteUser(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}

func (s *UserService) CreateUserWithRole(ctx context.Context, params CreateUserWithRoleParams) (*model.User, error) {
	tx, err := s.uow.Begin()
	if err != nil {
		return nil, err
	}

	hashedPassword, err := security.HashPassword(params.Password, security.DefaultParams)
	if err != nil {
		tx.Rollback()
		return nil, err
	}

	user := &model.User{
		Mail:     params.Mail,
		Password: hashedPassword,
		Name:     params.Name,
		Lastname: params.Lastname,
	}

	if err := tx.Users().Create(ctx, user); err != nil {
		tx.Rollback()
		return nil, err
	}

	for _, roleID := range params.RoleIDs {
		if err := tx.Roles().AssignRole(ctx, user.ID, roleID); err != nil {
			tx.Rollback()
			return nil, err
		}
	}

	if params.VolunteerNumber != "" {
		entryDate := params.EntryDate
		if entryDate.IsZero() {
			entryDate = time.Now()
		}
		status := "active"
		if params.IsInTraining {
			status = "in_training"
		}
		volunteer := &model.Volunteer{
			UserFK:          user.ID,
			VolunteerNumber: params.VolunteerNumber,
			EntryDate:       entryDate,
			Status:          status,
		}
		if err := tx.Volunteers().Create(ctx, volunteer); err != nil {
			tx.Rollback()
			return nil, err
		}
	}

	user.Password = ""
	return user, tx.Commit()
}
