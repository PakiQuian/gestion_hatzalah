package model

import (
	"time"

	"github.com/uptrace/bun"
)

type GlasgowComaScale struct {
	bun.BaseModel `bun:"table:glasgow_coma_scales,alias:gcs"`
	ID            int64     `bun:",pk,autoincrement"`
	ReportFK      int64     `bun:",notnull"`
	RecordTime    time.Time `bun:",notnull"`
	Eyes          *int      `bun:",null"`
	Verbal        *int      `bun:",null"`
	Motor         *int      `bun:",null"`
	TotalScore    *int      `bun:",null"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id"`
}
