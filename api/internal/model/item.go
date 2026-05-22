package model

import (
	"time"

	"github.com/uptrace/bun"
)

// Tracking modes determine how an item is measured / consumed.
const (
	TrackingModeSerializedSingle     = "serialized_single"
	TrackingModeSerializedPack       = "serialized_pack"
	TrackingModeSerializedVolumetric = "serialized_volumetric"
	TrackingModeBulk                 = "bulk"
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
	TrackingMode            string    `bun:",notnull,default:'serialized_single'" json:"trackingMode"`
	UnitOfMeasure           string    `bun:",notnull,default:'unit'" json:"unitOfMeasure"`
	PackSize                *float64  `bun:",nullzero" json:"packSize,omitempty"`
	ContainerUnit           *string   `bun:",nullzero" json:"containerUnit,omitempty"`
	LowStockThreshold       *float64  `bun:",nullzero" json:"lowStockThreshold,omitempty"`
	CreatedAt               time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt               time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con ItemCategory
	ItemCategory *ItemCategory `bun:"rel:belongs-to,join:item_category_fk=id" json:"itemCategory,omitempty"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	InventoryInstances []InventoryInstance `bun:"rel:has-many,join:id=item_fk" json:"inventoryInstances,omitempty"`
	ItemRequests       []ItemRequest       `bun:"rel:has-many,join:id=item_fk" json:"itemRequests,omitempty"`
}

// IsValidTrackingMode reports whether the value is one of the supported modes.
func IsValidTrackingMode(mode string) bool {
	switch mode {
	case TrackingModeSerializedSingle, TrackingModeSerializedPack,
		TrackingModeSerializedVolumetric, TrackingModeBulk:
		return true
	}
	return false
}

// InitialRemainingQuantity returns the value to seed an instance's remaining_quantity with.
// For pack/volumetric items it equals the catalog pack_size; for everything else it's 1.
func (it *Item) InitialRemainingQuantity() float64 {
	switch it.TrackingMode {
	case TrackingModeSerializedPack, TrackingModeSerializedVolumetric:
		if it.PackSize != nil {
			return *it.PackSize
		}
	}
	return 1.0
}
