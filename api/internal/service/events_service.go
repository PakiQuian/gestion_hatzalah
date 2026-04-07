package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type EventsService struct {
	repo *repository.EventsRepository
}

func NewEventsService(repo *repository.EventsRepository) *EventsService {
	return &EventsService{repo: repo}
}

func (s *EventsService) ListEvents(ctx context.Context, name *string, eventTypeID *string, mandatory *string) ([]model.Event, error) {
	return s.repo.GetAll(ctx, name, eventTypeID, mandatory)
}

func (s *EventsService) CreateEvent(ctx context.Context, event *model.Event) error {
	return s.repo.Create(ctx, event)
}

func (s *EventsService) GetEventByID(ctx context.Context, id int64) (*model.Event, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *EventsService) GetEventsByEventTypeFK(ctx context.Context, eventTypeFK int64) ([]model.Event, error) {
	return s.repo.GetByEventTypeFK(ctx, eventTypeFK)
}

func (s *EventsService) GetEventsByLocation(ctx context.Context, location string) ([]model.Event, error) {
	return s.repo.GetByLocation(ctx, location)
}

func (s *EventsService) GetMandatoryEvents(ctx context.Context) ([]model.Event, error) {
	return s.repo.GetMandatoryEvents(ctx)
}

func (s *EventsService) UpdateEvent(ctx context.Context, event *model.Event) error {
	return s.repo.Update(ctx, event)
}

func (s *EventsService) DeleteEvent(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
