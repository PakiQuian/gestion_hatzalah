package model

import (
	"time"

	"github.com/uptrace/bun"
)

type VitalSign struct {
	bun.BaseModel   `bun:"table:vital_signs,alias:vs"`
	ID              int64     `bun:",pk,autoincrement" json:"id"`
	ReportFK        int64     `bun:",notnull" json:"reportFK"`
	RecordTime      time.Time `bun:",notnull" json:"recordTime"`
	Pulse           *int      `bun:",null" json:"pulse,omitempty"`
	Ventilation     *int      `bun:",null" json:"ventilation,omitempty"`
	AVPUScale       string    `bun:",notnull" json:"avpuScale"`
	Glucose         *float64  `bun:",null" json:"glucose,omitempty"`
	Temperature     *float64  `bun:",null" json:"temperature,omitempty"`
	SkinCondition   string    `bun:",notnull" json:"skinCondition"`
	PupilsCondition string    `bun:"pupil_condition,notnull" json:"pupilsCondition"`
	CreatedAt       time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt       time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id" json:"-"`
}
