package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Institution struct {
	bun.BaseModel `bun:"table:institutions,alias:i"`
	ID            int64     `bun:",pk,autoincrement"`
	Name          string    `bun:",notnull"`
	Address       string    `bun:",notnull"`
	Phone         string    `bun:",notnull"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	Events             []Event             `bun:"rel:has-many,join:id=institution_location_fk"`
	InventoryInstances []InventoryInstance `bun:"rel:has-many,join:id=institution_fk"`
}
