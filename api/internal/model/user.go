package model

import (
	"time"

	"github.com/uptrace/bun"
)

type User struct {
	bun.BaseModel `bun:"table:users,alias:u"`
	ID            int64     `bun:",pk,autoincrement"`
	Mail          string    `bun:",unique,notnull"`
	Password      string    `bun:",notnull"`
	Name          string    `bun:",notnull"`
	Lastname      string    `bun:",notnull"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	Volunteers     []Volunteer     `bun:"rel:has-many,join:id=user_fk"`
	EventAttenders []EventAttender `bun:"rel:has-many,join:id=user_fk"`
}
