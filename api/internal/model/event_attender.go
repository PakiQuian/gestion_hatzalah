package model

import (
	"time"

	"github.com/uptrace/bun"
)

type EventAttender struct {
	bun.BaseModel `bun:"table:event_attenders,alias:ea"`
	UserFK        int64     `bun:",pk,notnull" json:"user_fk"`
	EventFK       int64     `bun:",pk,notnull" json:"event_fk"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"created_at,omitempty"`

	// Relación con User
	User *User `bun:"rel:belongs-to,join:user_fk=id"`

	// Relación con Event
	Event *Event `bun:"rel:belongs-to,join:event_fk=id"`
}
