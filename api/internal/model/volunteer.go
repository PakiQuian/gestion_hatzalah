package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Volunteer struct {
	// TODO: revisar si se pueden sacar los FK y usar relaciones
	bun.BaseModel   `bun:"table:volunteers,alias:v"`
	ID              int64     `bun:",pk,autoincrement" json:"id"`
	VolunteerNumber string    `bun:",unique,notnull" json:"volunteerNumber"`
	UserFK          int64     `bun:",notnull" json:"userFK"`
	EntryDate       time.Time `bun:",notnull" json:"entryDate"`
	Status          string     `bun:",notnull,default:'active'" json:"status"`
	DeletedAt       *time.Time `bun:",soft_delete,nullzero" json:"deletedAt,omitempty"`
	CreatedAt       time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt       time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con User
	User *User `bun:"rel:belongs-to,join:user_fk=id" json:"user,omitempty"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	VolunteersXEmergencies []VolunteersXEmergency `bun:"rel:has-many,join:id=volunteer_fk" json:"volunteersXEmergencies,omitempty"`
	InventoryInstances     []InventoryInstance    `bun:"rel:has-many,join:id=volunteer_fk" json:"inventoryInstances,omitempty"`
	ItemRequests           []ItemRequest          `bun:"rel:has-many,join:id=requester_volunteer_fk" json:"itemRequests,omitempty"`
	ConsumptionLogs        []ConsumptionLog       `bun:"rel:has-many,join:id=volunteer_fk" json:"consumptionLogs,omitempty"`
}
