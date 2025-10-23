package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type EventAttenderRepository struct {
	db *bun.DB
}

func NewEventAttenderRepository(db *bun.DB) *EventAttenderRepository {
	return &EventAttenderRepository{db: db}
}

func (r *EventAttenderRepository) GetAll(ctx context.Context) ([]model.EventAttender, error) {
	var eventAttenders []model.EventAttender
	err := r.db.NewSelect().
		Model(&eventAttenders).
		Relation("User").
		Relation("Event").
		Scan(ctx)
	return eventAttenders, err
}

func (r *EventAttenderRepository) Create(ctx context.Context, eventAttender *model.EventAttender) error {
	_, err := r.db.NewInsert().Model(eventAttender).Exec(ctx)
	return err
}

func (r *EventAttenderRepository) GetByUserFK(ctx context.Context, userFK int64) ([]model.EventAttender, error) {
	var eventAttenders []model.EventAttender
	err := r.db.NewSelect().
		Model(&eventAttenders).
		Relation("User").
		Relation("Event").
		Where("ea.user_fk = ?", userFK).
		Scan(ctx)
	return eventAttenders, err
}

func (r *EventAttenderRepository) GetByEventFK(ctx context.Context, eventFK int64) ([]model.EventAttender, error) {
	var eventAttenders []model.EventAttender
	err := r.db.NewSelect().
		Model(&eventAttenders).
		Relation("User").
		Relation("Event").
		Where("ea.event_fk = ?", eventFK).
		Scan(ctx)
	return eventAttenders, err
}

func (r *EventAttenderRepository) GetByUserAndEvent(ctx context.Context, userFK, eventFK int64) (*model.EventAttender, error) {
	var eventAttender model.EventAttender
	err := r.db.NewSelect().
		Model(&eventAttender).
		Relation("User").
		Relation("Event").
		Where("ea.user_fk = ? AND ea.event_fk = ?", userFK, eventFK).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &eventAttender, nil
}

func (r *EventAttenderRepository) Delete(ctx context.Context, userFK, eventFK int64) error {
	_, err := r.db.NewDelete().
		Model((*model.EventAttender)(nil)).
		Where("user_fk = ? AND event_fk = ?", userFK, eventFK).
		Exec(ctx)
	return err
}
