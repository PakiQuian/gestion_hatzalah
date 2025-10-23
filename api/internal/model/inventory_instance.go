package model

import (
	"fmt"
	"time"

	"github.com/uptrace/bun"
)

type InventoryInstance struct {
	bun.BaseModel   `bun:"table:inventory_instances,alias:ii"`
	ID              int64      `bun:",pk,autoincrement"`
	ItemFK          int64      `bun:",notnull"`
	LotNumber       string     `bun:",notnull"`
	SerialNumber    string     `bun:",notnull"`
	ExpirationDate  *time.Time `bun:",nullzero"`
	LastMaintenance *time.Time `bun:",nullzero"`
	NextMaintenance *time.Time `bun:",nullzero"`
	HeadquarterFK   *int64     `bun:",nullzero"`
	InstitutionFK   *int64     `bun:",nullzero"`
	VolunteerFK     *int64     `bun:",nullzero"`
	Status          string     `bun:",notnull,default:'available'"`
	CreatedAt       time.Time  `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt       time.Time  `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con Item
	Item *Item `bun:"rel:belongs-to,join:item_fk=id"`

	// Relación con Headquarters (opcional)
	Headquarter *Headquarters `bun:"rel:belongs-to,join:headquarter_fk=id"`

	// Relación con Institution (opcional)
	Institution *Institution `bun:"rel:belongs-to,join:institution_fk=id"`

	// Relación con Volunteer (opcional)
	Volunteer *Volunteer `bun:"rel:belongs-to,join:volunteer_fk=id"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	ConsumptionLogs []ConsumptionLog `bun:"rel:has-many,join:id=instance_fk"`
}

// ValidateLocationFKs valida que solo uno de los FKs de ubicación sea válido
func (ii *InventoryInstance) ValidateLocationFKs() error {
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
