package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type VolunteersXEmergencyRepository struct {
	db bun.IDB
}

func NewVolunteersXEmergencyRepository(db bun.IDB) *VolunteersXEmergencyRepository {
	return &VolunteersXEmergencyRepository{db: db}
}

func (r *VolunteersXEmergencyRepository) GetAll(ctx context.Context) ([]model.VolunteersXEmergency, error) {
	var volunteersXEmergency []model.VolunteersXEmergency
	err := r.db.NewSelect().
		Model(&volunteersXEmergency).
		Relation("Volunteer").
		Relation("Emergency").
		Scan(ctx)
	return volunteersXEmergency, err
}

func (r *VolunteersXEmergencyRepository) Create(ctx context.Context, volunteersXEmergency *model.VolunteersXEmergency) error {
	_, err := r.db.NewInsert().Model(volunteersXEmergency).Exec(ctx)
	return err
}

func (r *VolunteersXEmergencyRepository) GetByVolunteerFK(ctx context.Context, volunteerFK int64) ([]model.VolunteersXEmergency, error) {
	var volunteersXEmergency []model.VolunteersXEmergency
	err := r.db.NewSelect().
		Model(&volunteersXEmergency).
		Relation("Volunteer").
		Relation("Emergency").
		Where("vxe.volunteer_fk = ?", volunteerFK).
		Scan(ctx)
	return volunteersXEmergency, err
}

func (r *VolunteersXEmergencyRepository) GetByEmergencyFK(ctx context.Context, emergencyFK int64) ([]model.VolunteersXEmergency, error) {
	volunteersXEmergency := make([]model.VolunteersXEmergency, 0)
	err := r.db.NewSelect().
		Model(&volunteersXEmergency).
		Relation("Volunteer.User").
		Relation("Emergency").
		Where("vxe.emergency_fk = ?", emergencyFK).
		Scan(ctx)
	return volunteersXEmergency, err
}

func (r *VolunteersXEmergencyRepository) GetByVolunteerAndEmergency(ctx context.Context, volunteerFK, emergencyFK int64) (*model.VolunteersXEmergency, error) {
	var volunteersXEmergency model.VolunteersXEmergency
	err := r.db.NewSelect().
		Model(&volunteersXEmergency).
		Relation("Volunteer").
		Relation("Emergency").
		Where("vxe.volunteer_fk = ? AND vxe.emergency_fk = ?", volunteerFK, emergencyFK).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &volunteersXEmergency, nil
}

func (r *VolunteersXEmergencyRepository) Delete(ctx context.Context, volunteerFK, emergencyFK int64) error {
	_, err := r.db.NewDelete().
		Model((*model.VolunteersXEmergency)(nil)).
		Where("volunteer_fk = ? AND emergency_fk = ?", volunteerFK, emergencyFK).
		Exec(ctx)
	return err
}

// GetAssignedVolunteerStatuses returns the status of every volunteer assigned to an emergency.
func (r *VolunteersXEmergencyRepository) GetAssignedVolunteerStatuses(ctx context.Context, emergencyFK int64) ([]string, error) {
	var statuses []string
	err := r.db.NewSelect().
		TableExpr("volunteers_x_emergencies vxe").
		ColumnExpr("v.status").
		Join("JOIN volunteers v ON v.id = vxe.volunteer_fk").
		Where("vxe.emergency_fk = ?", emergencyFK).
		Scan(ctx, &statuses)
	return statuses, err
}

// GetAssignedVolunteerIDs returns the IDs of all volunteers assigned to an emergency.
func (r *VolunteersXEmergencyRepository) GetAssignedVolunteerIDs(ctx context.Context, emergencyFK int64) ([]int64, error) {
	var ids []int64
	err := r.db.NewSelect().
		TableExpr("volunteers_x_emergencies vxe").
		ColumnExpr("vxe.volunteer_fk").
		Where("vxe.emergency_fk = ?", emergencyFK).
		Scan(ctx, &ids)
	return ids, err
}
