package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Headquarters struct {
	bun.BaseModel `bun:"table:headquarters,alias:h"`
	ID            int64     `bun:",pk,autoincrement" json:"id"`
	Name          string    `bun:",notnull" json:"name"`
	Address       string    `bun:",notnull" json:"address"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	Events             []Event             `bun:"rel:has-many,join:id=headquarter_location_fk" json:"events,omitempty"`
	InventoryInstances []InventoryInstance `bun:"rel:has-many,join:id=headquarter_fk" json:"inventoryInstances,omitempty"`
	ItemRequests       []ItemRequest       `bun:"rel:has-many,join:id=source_headquarter_fk" json:"itemRequests,omitempty"`
}
