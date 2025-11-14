package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Item struct {
	bun.BaseModel           `bun:"table:items,alias:i"`
	ID                      int64     `bun:",pk,autoincrement" json:"id"`
	Name                    string    `bun:",notnull" json:"name"`
	Description             string    `bun:",notnull" json:"description"`
	IsTraceable             bool      `bun:",notnull,default:false" json:"isTraceable"`
	RequiresMaintenance     bool      `bun:",notnull,default:false" json:"requiresMaintenance"`
	MaintenanceIntervalDays int       `bun:",notnull,default:0" json:"maintenanceIntervalDays"`
	ItemCategoryFK          int64     `bun:",notnull" json:"itemCategoryFK"`
	CreatedAt               time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt               time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con ItemCategory
	ItemCategory *ItemCategory `bun:"rel:belongs-to,join:item_category_fk=id" json:"itemCategory,omitempty"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	InventoryInstances []InventoryInstance `bun:"rel:has-many,join:id=item_fk" json:"inventoryInstances,omitempty"`
	ItemRequests       []ItemRequest       `bun:"rel:has-many,join:id=item_fk" json:"itemRequests,omitempty"`
}
