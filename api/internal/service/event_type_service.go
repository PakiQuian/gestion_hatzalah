package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type EventTypeService struct {
	repo *repository.EventTypeRepository
}

func NewEventTypeService(repo *repository.EventTypeRepository) *EventTypeService {
	return &EventTypeService{repo: repo}
}

func (s *EventTypeService) ListEventTypes(ctx context.Context) ([]model.EventType, error) {
	return s.repo.GetAll(ctx)
}

func (s *EventTypeService) CreateEventType(ctx context.Context, eventType *model.EventType) error {
	return s.repo.Create(ctx, eventType)
}

func (s *EventTypeService) GetEventTypeByID(ctx context.Context, id int64) (*model.EventType, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *EventTypeService) GetEventTypeByName(ctx context.Context, name string) (*model.EventType, error) {
	return s.repo.GetByName(ctx, name)
}

func (s *EventTypeService) UpdateEventType(ctx context.Context, eventType *model.EventType) error {
	return s.repo.Update(ctx, eventType)
}

func (s *EventTypeService) DeleteEventType(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
