package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type EventAttenderService struct {
	repo *repository.EventAttenderRepository
}

func NewEventAttenderService(repo *repository.EventAttenderRepository) *EventAttenderService {
	return &EventAttenderService{repo: repo}
}

func (s *EventAttenderService) ListEventAttenders(ctx context.Context) ([]model.EventAttender, error) {
	return s.repo.GetAll(ctx)
}

func (s *EventAttenderService) CreateEventAttender(ctx context.Context, eventAttender *model.EventAttender) error {
	return s.repo.Create(ctx, eventAttender)
}

func (s *EventAttenderService) GetEventAttendersByUserFK(ctx context.Context, userFK int64) ([]model.EventAttender, error) {
	return s.repo.GetByUserFK(ctx, userFK)
}

func (s *EventAttenderService) GetEventAttendersByEventFK(ctx context.Context, eventFK int64) ([]model.EventAttender, error) {
	return s.repo.GetByEventFK(ctx, eventFK)
}

func (s *EventAttenderService) GetEventAttenderByUserAndEvent(ctx context.Context, userFK, eventFK int64) (*model.EventAttender, error) {
	return s.repo.GetByUserAndEvent(ctx, userFK, eventFK)
}

func (s *EventAttenderService) DeleteEventAttender(ctx context.Context, userFK, eventFK int64) error {
	return s.repo.Delete(ctx, userFK, eventFK)
}
