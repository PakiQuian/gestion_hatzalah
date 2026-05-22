package model

import (
	"time"

	"github.com/uptrace/bun"
)

type ConsumptionLog struct {
	bun.BaseModel    `bun:"table:consumption_logs,alias:cl"`
	ID               int64      `bun:",pk,autoincrement" json:"id"`
	InstanceFK       int64      `bun:",notnull" json:"instanceFK"`
	VolunteerFK      int64      `bun:",notnull" json:"volunteerFK"`
	ReportFK         int64      `bun:",notnull" json:"reportFK"`
	ConsumptionDate  time.Time  `bun:",notnull" json:"consumptionDate"`
	QuantityConsumed *float64   `bun:",null" json:"quantityConsumed,omitempty"`
	QuantityUnit     *string    `bun:",nullzero" json:"quantityUnit,omitempty"`
	DeletedAt        *time.Time `bun:",soft_delete,nullzero" json:"-"`
	CreatedAt        time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt        time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	Instance  *InventoryInstance `bun:"rel:belongs-to,join:instance_fk=id" json:"instance,omitempty"`
	Volunteer *Volunteer         `bun:"rel:belongs-to,join:volunteer_fk=id" json:"volunteer,omitempty"`
	Report    *Report            `bun:"rel:belongs-to,join:report_fk=id" json:"-"`
}
