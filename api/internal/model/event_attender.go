package model

import (
	"time"

	"github.com/uptrace/bun"
)

type EventAttender struct {
	bun.BaseModel `bun:"table:event_attenders,alias:ea"`
	UserFK        int64     `bun:",pk,notnull"`
	EventFK       int64     `bun:",pk,notnull"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con User
	User *User `bun:"rel:belongs-to,join:user_fk=id"`

	// Relación con Event
	Event *Event `bun:"rel:belongs-to,join:event_fk=id"`
}
