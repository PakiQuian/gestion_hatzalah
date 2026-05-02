package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Institution struct {
	bun.BaseModel `bun:"table:institutions,alias:i"`
	ID            int64     `bun:",pk,autoincrement" json:"id"`
	Name          string    `bun:",notnull" json:"name"`
	Address       string    `bun:",notnull" json:"address"`
	Phone         string    `bun:",notnull" json:"phone"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	Events             []Event             `bun:"rel:has-many,join:id=institution_location_fk" json:"events,omitempty"`
	InventoryInstances []InventoryInstance `bun:"rel:has-many,join:id=institution_fk" json:"inventoryInstances,omitempty"`
}
