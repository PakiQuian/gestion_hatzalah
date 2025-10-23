package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type EventTypeRepository struct {
	db *bun.DB
}

func NewEventTypeRepository(db *bun.DB) *EventTypeRepository {
	return &EventTypeRepository{db: db}
}

func (r *EventTypeRepository) GetAll(ctx context.Context) ([]model.EventType, error) {
	var eventTypes []model.EventType
	err := r.db.NewSelect().
		Model(&eventTypes).
		Relation("Events").
		Scan(ctx)
	return eventTypes, err
}

func (r *EventTypeRepository) Create(ctx context.Context, eventType *model.EventType) error {
	_, err := r.db.NewInsert().Model(eventType).Exec(ctx)
	return err
}

func (r *EventTypeRepository) GetByID(ctx context.Context, id int64) (*model.EventType, error) {
	var eventType model.EventType
	err := r.db.NewSelect().
		Model(&eventType).
		Relation("Events").
		Where("et.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &eventType, nil
}

func (r *EventTypeRepository) GetByName(ctx context.Context, name string) (*model.EventType, error) {
	var eventType model.EventType
	err := r.db.NewSelect().
		Model(&eventType).
		Relation("Events").
		Where("et.event_type_name = ?", name).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &eventType, nil
}

func (r *EventTypeRepository) Update(ctx context.Context, eventType *model.EventType) error {
	_, err := r.db.NewUpdate().Model(eventType).Where("id = ?", eventType.ID).Exec(ctx)
	return err
}

func (r *EventTypeRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.EventType)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
