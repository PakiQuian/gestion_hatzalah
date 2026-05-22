package repository

import (
	"context"

	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type RoleRepository struct {
	db bun.IDB
}

func NewRoleRepository(db bun.IDB) *RoleRepository {
	return &RoleRepository{db: db}
}

func (r *RoleRepository) GetAll(ctx context.Context) ([]model.Role, error) {
	var roles []model.Role
	err := r.db.NewSelect().Model(&roles).Scan(ctx)
	return roles, err
}

func (r *RoleRepository) GetByID(ctx context.Context, id int16) (*model.Role, error) {
	var role model.Role
	err := r.db.NewSelect().Model(&role).Where("id = ?", id).Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &role, nil
}

func (r *RoleRepository) GetRolesForUser(ctx context.Context, userID int64) ([]model.Role, error) {
	var roles []model.Role
	err := r.db.NewSelect().
		Model(&roles).
		Join("INNER JOIN user_roles AS ur ON ur.role_id = r.id").
		Where("ur.user_id = ?", userID).
		Scan(ctx)
	return roles, err
}

func (r *RoleRepository) GetRoleNamesForUser(ctx context.Context, userID int64) ([]string, error) {
	var names []string
	err := r.db.NewSelect().
		TableExpr("roles AS r").
		ColumnExpr("r.name").
		Join("INNER JOIN user_roles AS ur ON ur.role_id = r.id").
		Where("ur.user_id = ?", userID).
		Scan(ctx, &names)
	return names, err
}

func (r *RoleRepository) AssignRole(ctx context.Context, userID int64, roleID int16) error {
	ur := &model.UserRole{UserID: userID, RoleID: roleID}
	_, err := r.db.NewInsert().Model(ur).Ignore().Exec(ctx)
	return err
}

func (r *RoleRepository) GetByName(ctx context.Context, name string) (*model.Role, error) {
	var role model.Role
	err := r.db.NewSelect().Model(&role).Where("name = ?", name).Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &role, nil
}

func (r *RoleRepository) RemoveRole(ctx context.Context, userID int64, roleID int16) error {
	_, err := r.db.NewDelete().
		Model((*model.UserRole)(nil)).
		Where("user_id = ? AND role_id = ?", userID, roleID).
		Exec(ctx)
	return err
}
