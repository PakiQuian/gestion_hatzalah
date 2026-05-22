package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type UserRepository struct {
	db bun.IDB
}

func NewUserRepository(db bun.IDB) *UserRepository {
	return &UserRepository{db: db}
}

func (r *UserRepository) GetAll(ctx context.Context) ([]model.User, error) {
	var users []model.User
	err := r.db.NewSelect().Model(&users).Scan(ctx)
	return users, err
}

func (r *UserRepository) Create(ctx context.Context, user *model.User) error {
	_, err := r.db.NewInsert().Model(user).Exec(ctx)
	return err
}

func (r *UserRepository) GetByID(ctx context.Context, id int64) (*model.User, error) {
	var user model.User
	err := r.db.NewSelect().Model(&user).Where("id = ?", id).Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *UserRepository) Update(ctx context.Context, user *model.User) error {
	_, err := r.db.NewUpdate().
		Model(user).
		Column("mail", "name", "lastname", "updated_at").
		Where("id = ?", user.ID).
		Exec(ctx)
	return err
}

func (r *UserRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.User)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}

func (r *UserRepository) GetAllWithRoles(ctx context.Context) ([]model.UserWithRoles, error) {
	var users []model.User
	if err := r.db.NewSelect().Model(&users).Scan(ctx); err != nil {
		return nil, err
	}
	if len(users) == 0 {
		return []model.UserWithRoles{}, nil
	}

	userIDs := make([]int64, len(users))
	for i, u := range users {
		userIDs[i] = u.ID
	}

	var userRoles []model.UserRole
	if err := r.db.NewSelect().
		Model(&userRoles).
		Relation("Role").
		Where("ur.user_id IN (?)", bun.In(userIDs)).
		Scan(ctx); err != nil {
		return nil, err
	}

	rolesByUserID := make(map[int64][]model.Role)
	for _, ur := range userRoles {
		if ur.Role != nil {
			rolesByUserID[ur.UserID] = append(rolesByUserID[ur.UserID], *ur.Role)
		}
	}

	result := make([]model.UserWithRoles, len(users))
	for i, u := range users {
		roles := rolesByUserID[u.ID]
		if roles == nil {
			roles = []model.Role{}
		}
		result[i] = model.UserWithRoles{User: u, Roles: roles}
	}
	return result, nil
}

// GetVolunteerEmails returns the email addresses of all users that have a volunteer profile.
func (r *UserRepository) GetVolunteerEmails(ctx context.Context) ([]string, error) {
	var emails []string
	err := r.db.NewSelect().
		TableExpr("users AS u").
		ColumnExpr("u.mail").
		Join("INNER JOIN volunteers AS v ON v.user_fk = u.id").
		Scan(ctx, &emails)
	return emails, err
}

// GetVolunteerEmailMap returns a map of volunteerID → email for all volunteers.
func (r *UserRepository) GetVolunteerEmailMap(ctx context.Context) (map[int64]string, error) {
	var rows []struct {
		VolunteerID int64  `bun:"volunteer_id"`
		Email       string `bun:"email"`
	}
	err := r.db.NewSelect().
		TableExpr("users AS u").
		ColumnExpr("v.id AS volunteer_id, u.mail AS email").
		Join("INNER JOIN volunteers AS v ON v.user_fk = u.id").
		Scan(ctx, &rows)
	if err != nil {
		return nil, err
	}
	m := make(map[int64]string, len(rows))
	for _, row := range rows {
		m[row.VolunteerID] = row.Email
	}
	return m, nil
}

// GetResponsibleEmailsByHeadquarterFK returns emails of users responsible for a given headquarters.
func (r *UserRepository) GetResponsibleEmailsByHeadquarterFK(ctx context.Context, headquarterFK int64) ([]string, error) {
	var emails []string
	err := r.db.NewSelect().
		TableExpr("users AS u").
		ColumnExpr("u.mail").
		Join("INNER JOIN responsible_headquarters AS rh ON rh.user_fk = u.id").
		Where("rh.headquarter_fk = ?", headquarterFK).
		Scan(ctx, &emails)
	return emails, err
}

// GetResponsibleEmailsByInstitutionFK returns emails of users responsible for a given institution.
func (r *UserRepository) GetResponsibleEmailsByInstitutionFK(ctx context.Context, institutionFK int64) ([]string, error) {
	var emails []string
	err := r.db.NewSelect().
		TableExpr("users AS u").
		ColumnExpr("u.mail").
		Join("INNER JOIN responsible_institutions AS ri ON ri.user_fk = u.id").
		Where("ri.institution_fk = ?", institutionFK).
		Scan(ctx, &emails)
	return emails, err
}
