package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Item struct {
	bun.BaseModel           `bun:"table:items,alias:i"`
	ID                      int64     `bun:",pk,autoincrement"`
	Name                    string    `bun:",notnull"`
	Description             string    `bun:",notnull"`
	IsTraceable             bool      `bun:",notnull,default:false"`
	RequiresMaintenance     bool      `bun:",notnull,default:false"`
	MaintenanceIntervalDays int       `bun:",notnull,default:0"`
	ItemCategoryFK          int64     `bun:",notnull"`
	CreatedAt               time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt               time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con ItemCategory
	ItemCategory *ItemCategory `bun:"rel:belongs-to,join:item_category_fk=id"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	InventoryInstances []InventoryInstance `bun:"rel:has-many,join:id=item_fk"`
	ItemRequests       []ItemRequest       `bun:"rel:has-many,join:id=item_fk"`
}
