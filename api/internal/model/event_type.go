package model

import (
	"time"

	"github.com/uptrace/bun"
)

type EventType struct {
	bun.BaseModel `bun:"table:event_types,alias:et"`
	ID            int64     `bun:",pk,autoincrement"`
	EventTypeName string    `bun:",notnull"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	Events []Event `bun:"rel:has-many,join:id=event_type_fk"`
}
