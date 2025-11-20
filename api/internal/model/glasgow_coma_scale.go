package model

import (
	"time"

	"github.com/uptrace/bun"
)

type GlasgowComaScale struct {
	bun.BaseModel `bun:"table:glasgow_coma_scales,alias:gcs"`
	ID            int64     `bun:",pk,autoincrement" json:"id"`
	ReportFK      int64     `bun:",notnull" json:"reportFK"`
	RecordTime    time.Time `bun:",notnull" json:"recordTime"`
	Eyes          *int      `bun:",null" json:"eyes,omitempty"`
	Verbal        *int      `bun:",null" json:"verbal,omitempty"`
	Motor         *int      `bun:",null" json:"motor,omitempty"`
	TotalScore    *int      `bun:",null" json:"totalScore,omitempty"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id" json:"-"`
}
