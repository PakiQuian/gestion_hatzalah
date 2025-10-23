package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type ApgarScoreRepository struct {
	db *bun.DB
}

func NewApgarScoreRepository(db *bun.DB) *ApgarScoreRepository {
	return &ApgarScoreRepository{db: db}
}

func (r *ApgarScoreRepository) GetAll(ctx context.Context) ([]model.ApgarScore, error) {
	var apgarScores []model.ApgarScore
	err := r.db.NewSelect().
		Model(&apgarScores).
		Relation("Report").
		Scan(ctx)
	return apgarScores, err
}

func (r *ApgarScoreRepository) Create(ctx context.Context, apgarScore *model.ApgarScore) error {
	_, err := r.db.NewInsert().Model(apgarScore).Exec(ctx)
	return err
}

func (r *ApgarScoreRepository) GetByID(ctx context.Context, id int64) (*model.ApgarScore, error) {
	var apgarScore model.ApgarScore
	err := r.db.NewSelect().
		Model(&apgarScore).
		Relation("Report").
		Where("a.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &apgarScore, nil
}

func (r *ApgarScoreRepository) GetByReportFK(ctx context.Context, reportFK int64) ([]model.ApgarScore, error) {
	var apgarScores []model.ApgarScore
	err := r.db.NewSelect().
		Model(&apgarScores).
		Relation("Report").
		Where("a.report_fk = ?", reportFK).
		Order("a.score_minute ASC").
		Scan(ctx)
	return apgarScores, err
}

func (r *ApgarScoreRepository) GetByReportFKAndMinute(ctx context.Context, reportFK int64, scoreMinute int) (*model.ApgarScore, error) {
	var apgarScore model.ApgarScore
	err := r.db.NewSelect().
		Model(&apgarScore).
		Relation("Report").
		Where("a.report_fk = ? AND a.score_minute = ?", reportFK, scoreMinute).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &apgarScore, nil
}

func (r *ApgarScoreRepository) Update(ctx context.Context, apgarScore *model.ApgarScore) error {
	_, err := r.db.NewUpdate().Model(apgarScore).Where("id = ?", apgarScore.ID).Exec(ctx)
	return err
}

func (r *ApgarScoreRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.ApgarScore)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
