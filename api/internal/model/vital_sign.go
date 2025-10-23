package model

import (
	"time"

	"github.com/uptrace/bun"
)

type VitalSign struct {
	bun.BaseModel   `bun:"table:vital_signs,alias:vs"`
	ID              int64     `bun:",pk,autoincrement"`
	ReportFK        int64     `bun:",notnull"`
	RecordTime      time.Time `bun:",notnull"`
	Pulse           *int      `bun:",null"`
	Ventilation     *int      `bun:",null"`
	AVPUScale       string    `bun:",notnull"`
	Glucose         *float64  `bun:",null"`
	Temperature     *float64  `bun:",null"`
	SkinCondition   string    `bun:",notnull"`
	PupilsCondition string    `bun:",notnull"`
	CreatedAt       time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt       time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id"`
}
