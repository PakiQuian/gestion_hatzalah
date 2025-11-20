package model

import (
	"time"

	"github.com/uptrace/bun"
)

type AppliedTreatment struct {
	bun.BaseModel `bun:"table:applied_treatments,alias:at"`
	ID            int64     `bun:",pk,autoincrement" json:"id"`
	ReportFK      int64     `bun:",notnull" json:"reportFK"`
	TreatmentType string    `bun:",notnull" json:"treatmentType"`
	Details       string    `bun:",notnull" json:"details"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id" json:"-"`
}
