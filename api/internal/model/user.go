package model

import (
	"time"

	"github.com/uptrace/bun"
)

type User struct {
	bun.BaseModel `bun:"table:users,alias:u"`
	ID            int64     `bun:",pk,autoincrement" json:"id"`
	Mail          string    `bun:",unique,notnull" json:"email"`
	Password      string    `bun:",notnull" json:"-"`
	Name          string    `bun:",notnull" json:"name"`
	Lastname      string    `bun:",notnull" json:"lastName"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	Volunteers     []Volunteer     `bun:"rel:has-many,join:id=user_fk" json:"volunteers,omitempty"`
	EventAttenders []EventAttender `bun:"rel:has-many,join:id=user_fk" json:"eventAttenders,omitempty"`
}

type UserWithRoles struct {
	User
	Roles []Role `json:"roles"`
}
