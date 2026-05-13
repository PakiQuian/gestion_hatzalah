package model

import (
	"fmt"
	"time"

	"github.com/uptrace/bun"
)

// Status values for an inventory instance.
const (
	InstanceStatusAvailable     = "available"
	InstanceStatusPartiallyUsed = "partially_used"
	InstanceStatusEmpty         = "empty"
	InstanceStatusConsumed      = "consumed"
	InstanceStatusExpired       = "expired"
	InstanceStatusDiscarded     = "discarded"
	// InstanceStatusInTransit marks instances that have been picked up from HQ
	// for a refill order but not yet deposited at the destination.
	InstanceStatusInTransit = "in_transit"
)

type InventoryInstance struct {
	bun.BaseModel     `bun:"table:inventory_instances,alias:ii"`
	ID                int64      `bun:",pk,autoincrement" json:"id"`
	ItemFK            int64      `bun:",notnull" json:"itemFK"`
	LotNumber         string     `bun:",notnull" json:"lotNumber"`
	SerialNumber      string     `bun:",notnull" json:"serialNumber"`
	ExpirationDate    *time.Time `bun:",nullzero" json:"expirationDate,omitempty"`
	LastMaintenance   *time.Time `bun:",nullzero" json:"lastMaintenance,omitempty"`
	NextMaintenance   *time.Time `bun:",nullzero" json:"nextMaintenance,omitempty"`
	HeadquarterFK     *int64     `bun:",nullzero" json:"headquarterFK,omitempty"`
	InstitutionFK     *int64     `bun:",nullzero" json:"institutionFK,omitempty"`
	VolunteerFK       *int64     `bun:",nullzero" json:"volunteerFK,omitempty"`
	Status            string     `bun:",notnull,default:'available'" json:"status"`
	RemainingQuantity *float64   `bun:",nullzero" json:"remainingQuantity,omitempty"`
	CreatedAt         time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt         time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con Item
	Item *Item `bun:"rel:belongs-to,join:item_fk=id" json:"item,omitempty"`

	// Relación con Headquarters (opcional)
	Headquarter *Headquarters `bun:"rel:belongs-to,join:headquarter_fk=id" json:"headquarter,omitempty"`

	// Relación con Institution (opcional)
	Institution *Institution `bun:"rel:belongs-to,join:institution_fk=id" json:"institution,omitempty"`

	// Relación con Volunteer (opcional)
	Volunteer *Volunteer `bun:"rel:belongs-to,join:volunteer_fk=id" json:"volunteer,omitempty"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	ConsumptionLogs []ConsumptionLog `bun:"rel:has-many,join:id=instance_fk" json:"consumptionLogs,omitempty"`
}

// ValidateLocationFKs valida que solo uno de los FKs de ubicación sea válido.
// In-transit instances are exempt: they have no location FK while en route.
func (ii *InventoryInstance) ValidateLocationFKs() error {
	if ii.Status == InstanceStatusInTransit {
		return nil
	}
	nonNullCount := 0
	if ii.HeadquarterFK != nil {
		nonNullCount++
	}
	if ii.InstitutionFK != nil {
		nonNullCount++
	}
	if ii.VolunteerFK != nil {
		nonNullCount++
	}

	if nonNullCount != 1 {
		return fmt.Errorf("exactly one location FK must be set (headquarter, institution, or volunteer)")
	}

	return nil
}

// SetLocationFK establece la ubicación y limpia las otras
func (ii *InventoryInstance) SetLocationFK(locationType string, id int64) {
	// Limpiar todos los FKs
	ii.HeadquarterFK = nil
	ii.InstitutionFK = nil
	ii.VolunteerFK = nil

	// Establecer el FK correspondiente
	switch locationType {
	case "headquarter":
		ii.HeadquarterFK = &id
	case "institution":
		ii.InstitutionFK = &id
	case "volunteer":
		ii.VolunteerFK = &id
	}
}

// ComputeStatusFromRemaining returns the status this instance should have given its
// remaining quantity, the parent item, and the previous status. The previous status is
// preserved when no remaining_quantity transition applies (e.g. expired/discarded rows).
func ComputeStatusFromRemaining(item *Item, remaining float64, prevStatus string) string {
	if prevStatus == InstanceStatusExpired || prevStatus == InstanceStatusDiscarded {
		return prevStatus
	}
	if remaining <= 0 {
		if item != nil && item.TrackingMode == TrackingModeSerializedSingle {
			return InstanceStatusConsumed
		}
		return InstanceStatusEmpty
	}
	if item != nil && item.LowStockThreshold != nil && remaining <= *item.LowStockThreshold {
		return InstanceStatusPartiallyUsed
	}
	if item != nil && item.PackSize != nil && *item.PackSize > 0 &&
		remaining < *item.PackSize {
		return InstanceStatusPartiallyUsed
	}
	return InstanceStatusAvailable
}
