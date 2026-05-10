package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type VolunteerRepository struct {
	db bun.IDB
}

func NewVolunteerRepository(db bun.IDB) *VolunteerRepository {
	return &VolunteerRepository{db: db}
}

func (r *VolunteerRepository) GetAll(ctx context.Context, search string, status string) ([]model.Volunteer, error) {
	volunteers := make([]model.Volunteer, 0)
	query := r.db.NewSelect().
		Model(&volunteers).
		Relation("User")

	if status != "" {
		query = query.Where("v.status = ?", status)
	}

	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.WhereGroup(" AND ", func(q *bun.SelectQuery) *bun.SelectQuery {
			return q.
				Where("LOWER(v.volunteer_number) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(user.name) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(user.lastname) LIKE LOWER(?)", searchPattern).
				WhereOr("LOWER(user.mail) LIKE LOWER(?)", searchPattern)
		})
	}

	err := query.Scan(ctx)
	if err != nil {
		return nil, err
	}
	return volunteers, nil
}

func (r *VolunteerRepository) UpdateStatus(ctx context.Context, id int64, status string) error {
	_, err := r.db.NewUpdate().
		Model((*model.Volunteer)(nil)).
		Set("status = ?", status).
		Where("id = ?", id).
		Exec(ctx)
	return err
}

func (r *VolunteerRepository) Create(ctx context.Context, volunteer *model.Volunteer) error {
	_, err := r.db.NewInsert().Model(volunteer).Exec(ctx)
	return err
}

func (r *VolunteerRepository) GetByID(ctx context.Context, id int64) (*model.Volunteer, error) {
	var volunteer model.Volunteer
	err := r.db.NewSelect().
		Model(&volunteer).
		Relation("User").
		Where("v.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &volunteer, nil
}

func (r *VolunteerRepository) GetByVolunteerNumber(ctx context.Context, volunteerNumber string) (*model.Volunteer, error) {
	var volunteer model.Volunteer
	err := r.db.NewSelect().
		Model(&volunteer).
		Relation("User").
		Where("v.volunteer_number = ?", volunteerNumber).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &volunteer, nil
}

func (r *VolunteerRepository) GetByUserFK(ctx context.Context, userFK int64) (*model.Volunteer, error) {
	var volunteer model.Volunteer
	err := r.db.NewSelect().
		Model(&volunteer).
		Relation("User").
		Where("v.user_fk = ?", userFK).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &volunteer, nil
}

func (r *VolunteerRepository) Update(ctx context.Context, volunteer *model.Volunteer) error {
	_, err := r.db.NewUpdate().
		Model(volunteer).
		Column("volunteer_number", "entry_date", "updated_at").
		Where("id = ?", volunteer.ID).
		Exec(ctx)
	return err
}

func (r *VolunteerRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.Volunteer)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}

// GetVolunteersNotAttendingEvent returns active volunteers who have not registered
// as attenders for the given event.
func (r *VolunteerRepository) GetVolunteersNotAttendingEvent(ctx context.Context, eventFK int64) ([]model.Volunteer, error) {
	volunteers := make([]model.Volunteer, 0)
	err := r.db.NewSelect().
		Model(&volunteers).
		Relation("User").
		Where("v.status = ?", "active").
		Where("v.user_fk NOT IN (?)",
			r.db.NewSelect().
				TableExpr("event_attenders ea").
				ColumnExpr("ea.user_fk").
				Where("ea.event_fk = ?", eventFK),
		).
		Scan(ctx)
	return volunteers, err
}
