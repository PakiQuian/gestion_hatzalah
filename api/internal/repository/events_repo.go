package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type EventsRepository struct {
	db *bun.DB
}

func NewEventsRepository(db *bun.DB) *EventsRepository {
	return &EventsRepository{db: db}
}

func (r *EventsRepository) GetAll(ctx context.Context, name *string, eventTypeID *string, mandatory *string) ([]model.Event, error) {
	var events []model.Event
	query := r.db.NewSelect().
		Model(&events).
		Relation("EventType").
		Relation("InstitutionLocation").
		Relation("HeadquarterLocation").
		Relation("EventAttenders")

	if name != nil && *name != "" {
		searchPattern := "%" + *name + "%"
		query = query.Where("LOWER(e.name) LIKE LOWER(?)", searchPattern)
	}

	if eventTypeID != nil && *eventTypeID != "" {
		query = query.Where("e.event_type_fk = ?", *eventTypeID)
	}

	if mandatory != nil {
		switch *mandatory {
		case "mandatory":
			query = query.Where("e.is_mandatory = ?", true)
		case "optional":
			query = query.Where("e.is_mandatory = ?", false)
		}
	}

	err := query.Scan(ctx)
	return events, err
}

func (r *EventsRepository) Create(ctx context.Context, event *model.Event) error {
	// Validar que solo un FK de ubicación esté establecido
	if err := event.ValidateLocationFKs(); err != nil {
		return err
	}

	_, err := r.db.NewInsert().Model(event).Exec(ctx)
	return err
}

func (r *EventsRepository) GetByID(ctx context.Context, id int64) (*model.Event, error) {
	var event model.Event
	err := r.db.NewSelect().
		Model(&event).
		Relation("EventType").
		Relation("InstitutionLocation").
		Relation("HeadquarterLocation").
		Relation("EventAttenders").
		Where("e.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &event, nil
}

func (r *EventsRepository) GetByEventTypeFK(ctx context.Context, eventTypeFK int64) ([]model.Event, error) {
	var events []model.Event
	err := r.db.NewSelect().
		Model(&events).
		Relation("EventType").
		Relation("EventAttenders").
		Where("e.event_type_fk = ?", eventTypeFK).
		Scan(ctx)
	return events, err
}

func (r *EventsRepository) GetByLocation(ctx context.Context, location string) ([]model.Event, error) {
	var events []model.Event
	err := r.db.NewSelect().
		Model(&events).
		Relation("EventType").
		Relation("EventAttenders").
		Where("e.location = ?", location).
		Scan(ctx)
	return events, err
}

func (r *EventsRepository) GetMandatoryEvents(ctx context.Context) ([]model.Event, error) {
	var events []model.Event
	err := r.db.NewSelect().
		Model(&events).
		Relation("EventType").
		Relation("InstitutionLocation").
		Relation("HeadquarterLocation").
		Relation("EventAttenders").
		Where("e.is_mandatory = ?", true).
		Scan(ctx)
	return events, err
}

func (r *EventsRepository) GetByInstitutionLocationFK(ctx context.Context, institutionFK int64) ([]model.Event, error) {
	var events []model.Event
	err := r.db.NewSelect().
		Model(&events).
		Relation("EventType").
		Relation("InstitutionLocation").
		Relation("HeadquarterLocation").
		Relation("EventAttenders").
		Where("e.institution_location_fk = ?", institutionFK).
		Scan(ctx)
	return events, err
}

func (r *EventsRepository) GetByHeadquarterLocationFK(ctx context.Context, headquarterFK int64) ([]model.Event, error) {
	var events []model.Event
	err := r.db.NewSelect().
		Model(&events).
		Relation("EventType").
		Relation("InstitutionLocation").
		Relation("HeadquarterLocation").
		Relation("EventAttenders").
		Where("e.headquarter_location_fk = ?", headquarterFK).
		Scan(ctx)
	return events, err
}

// TransferLocation transfiere un evento de una ubicación a otra
func (r *EventsRepository) TransferLocation(ctx context.Context, eventID int64, newLocationType string, newLocationID int64) error {
	event, err := r.GetByID(ctx, eventID)
	if err != nil {
		return err
	}

	// Establecer nueva ubicación
	event.SetLocationFK(newLocationType, newLocationID)

	// Actualizar en la base de datos
	return r.Update(ctx, event)
}

func (r *EventsRepository) Update(ctx context.Context, event *model.Event) error {
	// Validar que solo un FK de ubicación esté establecido
	if err := event.ValidateLocationFKs(); err != nil {
		return err
	}

	_, err := r.db.NewUpdate().Model(event).Where("id = ?", event.ID).Exec(ctx)
	return err
}

func (r *EventsRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.Event)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}
