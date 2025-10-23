package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Volunteer struct {
	// TODO: revisar si se pueden sacar los FK y usar relaciones
	bun.BaseModel   `bun:"table:volunteers,alias:v"`
	ID              int64     `bun:",pk,autoincrement"`
	VolunteerNumber string    `bun:",unique,notnull"`
	UserFK          int64     `bun:",notnull"`
	EntryDate       time.Time `bun:",notnull"`
	CreatedAt       time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt       time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con User
	User *User `bun:"rel:belongs-to,join:user_fk=id"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	VolunteersXEmergencies []VolunteersXEmergency `bun:"rel:has-many,join:id=volunteer_fk"`
	InventoryInstances     []InventoryInstance    `bun:"rel:has-many,join:id=volunteer_fk"`
	ItemRequests           []ItemRequest          `bun:"rel:has-many,join:id=requester_volunteer_fk"`
	ConsumptionLogs        []ConsumptionLog       `bun:"rel:has-many,join:id=volunteer_fk"`
}
