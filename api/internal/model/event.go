package model

import (
	"fmt"
	"time"

	"github.com/uptrace/bun"
)

type Event struct {
	bun.BaseModel         `bun:"table:events,alias:e"`
	ID                    int64     `bun:",pk,autoincrement"`
	Name                  string    `bun:",notnull"`
	EventDateTime         time.Time `bun:"event_datetime,notnull"`
	Location              *string   `bun:",nullzero"`
	MaxParticipants       int       `bun:",notnull"`
	IsMandatory           bool      `bun:",notnull,default:false"`
	EventTypeFK           int64     `bun:",notnull"`
	InstitutionLocationFK *int64    `bun:",nullzero"`
	HeadquarterLocationFK *int64    `bun:",nullzero"`
	CreatedAt             time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt             time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con EventType
	EventType *EventType `bun:"rel:belongs-to,join:event_type_fk=id"`

	// Relación con Institution (opcional)
	InstitutionLocation *Institution `bun:"rel:belongs-to,join:institution_location_fk=id"`

	// Relación con Headquarters (opcional)
	HeadquarterLocation *Headquarters `bun:"rel:belongs-to,join:headquarter_location_fk=id"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	EventAttenders []EventAttender `bun:"rel:has-many,join:id=event_fk"`
}

// ValidateLocationFKs valida que solo uno de los FKs de ubicación sea válido
func (e *Event) ValidateLocationFKs() error {
	nonNullCount := 0
	if e.InstitutionLocationFK != nil {
		nonNullCount++
	}
	if e.HeadquarterLocationFK != nil {
		nonNullCount++
	}

	if nonNullCount > 1 {
		return fmt.Errorf("only one location FK can be set (institution or headquarter)")
	}

	return nil
}

// SetLocationFK establece la ubicación y limpia las otras
func (e *Event) SetLocationFK(locationType string, id int64) {
	// Limpiar todos los FKs
	e.InstitutionLocationFK = nil
	e.HeadquarterLocationFK = nil

	// Establecer el FK correspondiente
	switch locationType {
	case "institution":
		e.InstitutionLocationFK = &id
	case "headquarter":
		e.HeadquarterLocationFK = &id
	}
}
