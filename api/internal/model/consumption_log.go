package model

import (
	"time"

	"github.com/uptrace/bun"
)

type ConsumptionLog struct {
	bun.BaseModel    `bun:"table:consumption_logs,alias:cl"`
	ID               int64     `bun:",pk,autoincrement"`
	InstanceFK       int64     `bun:",notnull"`
	VolunteerFK      int64     `bun:",notnull"`
	ReportFK         int64     `bun:",notnull"`
	ConsumptionDate  time.Time `bun:",notnull"`
	QuantityConsumed *float64  `bun:",null" json:"quantityConsumed,omitempty"`
	QuantityUnit     *string   `bun:",nullzero" json:"quantityUnit,omitempty"`
	CreatedAt        time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt        time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con InventoryInstance
	Instance *InventoryInstance `bun:"rel:belongs-to,join:instance_fk=id"`

	// Relación con Volunteer
	Volunteer *Volunteer `bun:"rel:belongs-to,join:volunteer_fk=id"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id"`
}
