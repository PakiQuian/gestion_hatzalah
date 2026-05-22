package service

import (
	"context"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type RoleService struct {
	repo *repository.RoleRepository
}

func NewRoleService(repo *repository.RoleRepository) *RoleService {
	return &RoleService{repo: repo}
}

func (s *RoleService) ListRoles(ctx context.Context) ([]model.Role, error) {
	return s.repo.GetAll(ctx)
}

func (s *RoleService) GetRolesForUser(ctx context.Context, userID int64) ([]model.Role, error) {
	return s.repo.GetRolesForUser(ctx, userID)
}

func (s *RoleService) GetRoleNamesForUser(ctx context.Context, userID int64) ([]string, error) {
	return s.repo.GetRoleNamesForUser(ctx, userID)
}

func (s *RoleService) AssignRole(ctx context.Context, userID int64, roleID int16) error {
	return s.repo.AssignRole(ctx, userID, roleID)
}

func (s *RoleService) RemoveRole(ctx context.Context, userID int64, roleID int16) error {
	return s.repo.RemoveRole(ctx, userID, roleID)
}
