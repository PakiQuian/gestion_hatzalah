package repository

import (
	"context"

	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type TrainingRepository struct {
	db bun.IDB
}

func NewTrainingRepository(db bun.IDB) *TrainingRepository {
	return &TrainingRepository{db: db}
}

func (r *TrainingRepository) GetAllPhases(ctx context.Context) ([]model.TrainingPhase, error) {
	phases := make([]model.TrainingPhase, 0)
	err := r.db.NewSelect().
		Model(&phases).
		OrderExpr("tp.display_order ASC").
		Scan(ctx)
	return phases, err
}

func (r *TrainingRepository) GetProgressByVolunteerID(ctx context.Context, volunteerID int64) ([]model.VolunteerTrainingProgress, error) {
	progress := make([]model.VolunteerTrainingProgress, 0)
	err := r.db.NewSelect().
		Model(&progress).
		Relation("Phase").
		Relation("CompletedBy").
		Where("vtp.volunteer_fk = ?", volunteerID).
		Scan(ctx)
	return progress, err
}

func (r *TrainingRepository) MarkPhaseComplete(ctx context.Context, progress *model.VolunteerTrainingProgress) error {
	_, err := r.db.NewInsert().Model(progress).Exec(ctx)
	return err
}

func (r *TrainingRepository) UnmarkPhaseComplete(ctx context.Context, volunteerID int64, phaseID int16) error {
	_, err := r.db.NewDelete().
		Model((*model.VolunteerTrainingProgress)(nil)).
		Where("volunteer_fk = ? AND phase_fk = ?", volunteerID, phaseID).
		Exec(ctx)
	return err
}

func (r *TrainingRepository) GetCompletedRequiredCount(ctx context.Context, volunteerID int64) (int, error) {
	count, err := r.db.NewSelect().
		TableExpr("volunteer_training_progress vtp").
		Join("JOIN training_phases tp ON tp.id = vtp.phase_fk").
		Where("vtp.volunteer_fk = ? AND tp.required = TRUE", volunteerID).
		Count(ctx)
	return count, err
}

func (r *TrainingRepository) GetTotalRequiredCount(ctx context.Context) (int, error) {
	count, err := r.db.NewSelect().
		Model((*model.TrainingPhase)(nil)).
		Where("required = TRUE").
		Count(ctx)
	return count, err
}

type VolunteerProgressCount struct {
	VolunteerFK int64 `bun:"volunteer_fk"`
	Completed   int   `bun:"completed"`
}

func (r *TrainingRepository) GetProgressCountsForVolunteers(ctx context.Context, volunteerIDs []int64) ([]VolunteerProgressCount, error) {
	counts := make([]VolunteerProgressCount, 0)
	if len(volunteerIDs) == 0 {
		return counts, nil
	}
	err := r.db.NewSelect().
		TableExpr("volunteer_training_progress vtp").
		ColumnExpr("vtp.volunteer_fk, COUNT(vtp.id) AS completed").
		Join("JOIN training_phases tp ON tp.id = vtp.phase_fk").
		Where("vtp.volunteer_fk IN (?) AND tp.required = TRUE", bun.In(volunteerIDs)).
		GroupExpr("vtp.volunteer_fk").
		Scan(ctx, &counts)
	return counts, err
}
