package model

import (
	"time"

	"github.com/uptrace/bun"
)

type AppliedTreatment struct {
	bun.BaseModel `bun:"table:applied_treatments,alias:at"`
	ID            int64     `bun:",pk,autoincrement"`
	ReportFK      int64     `bun:",notnull"`
	TreatmentType string    `bun:",notnull"`
	Details       string    `bun:",notnull"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id"`
}
