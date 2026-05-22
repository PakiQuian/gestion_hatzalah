package service

import (
	"context"
	"gestion-hatzalah/internal/logger"
	"gestion-hatzalah/internal/mailer"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type EventsService struct {
	repo          *repository.EventsRepository
	mailer        mailer.Mailer
	userRepo      *repository.UserRepository
	volunteerRepo *repository.VolunteerRepository
}

// MandatoryEventMissed groups a mandatory event with the active volunteers who did not attend.
type MandatoryEventMissed struct {
	Event            model.Event      `json:"event"`
	MissedVolunteers []model.Volunteer `json:"missedVolunteers"`
}

func NewEventsService(
	repo *repository.EventsRepository,
	m mailer.Mailer,
	userRepo *repository.UserRepository,
	volunteerRepo *repository.VolunteerRepository,
) *EventsService {
	return &EventsService{repo: repo, mailer: m, userRepo: userRepo, volunteerRepo: volunteerRepo}
}

func (s *EventsService) ListEvents(ctx context.Context, name *string, eventTypeID *string, mandatory *string) ([]model.Event, error) {
	return s.repo.GetAll(ctx, name, eventTypeID, mandatory)
}

func (s *EventsService) CreateEvent(ctx context.Context, event *model.Event) error {
	if err := s.repo.Create(ctx, event); err != nil {
		return err
	}
	go s.notifyVolunteers(event)
	return nil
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

// GetMandatoryMissedAttendance returns all mandatory events paired with the active
// volunteers who have not registered attendance for each event.
func (s *EventsService) GetMandatoryMissedAttendance(ctx context.Context) ([]MandatoryEventMissed, error) {
	mandatoryEvents, err := s.repo.GetMandatoryEvents(ctx)
	if err != nil {
		return nil, err
	}
	result := make([]MandatoryEventMissed, 0, len(mandatoryEvents))
	for _, event := range mandatoryEvents {
		missed, err := s.volunteerRepo.GetVolunteersNotAttendingEvent(ctx, event.ID)
		if err != nil {
			return nil, err
		}
		result = append(result, MandatoryEventMissed{
			Event:            event,
			MissedVolunteers: missed,
		})
	}
	return result, nil
}

func (s *EventsService) notifyVolunteers(event *model.Event) {
	emails, err := s.userRepo.GetVolunteerEmails(context.Background())
	if err != nil {
		logger.Error("notifyVolunteers: failed to fetch emails: %v", err)
		return
	}
	if len(emails) == 0 {
		return
	}

	subject := "Nuevo evento: " + event.Name
	body := mailer.NewEventHTML(event.Name, event.EventDateTime, event.Location, event.IsMandatory)

	for _, email := range emails {
		if err := s.mailer.Send(email, subject, body); err != nil {
			logger.Error("notifyVolunteers: failed to send to %s: %v", email, err)
		}
	}
}
