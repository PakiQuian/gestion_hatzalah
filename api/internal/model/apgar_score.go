package model

import (
	"time"

	"github.com/uptrace/bun"
)

type ApgarScore struct {
	bun.BaseModel `bun:"table:apgar_scores,alias:a"`
	ID            int64     `bun:",pk,autoincrement"`
	ReportFK      int64     `bun:",notnull"`
	ScoreMinute   *int       `bun:",null"`
	Appearance    *int       `bun:",null"`
	Pulse         *int       `bun:",null"`
	Grimace       *int       `bun:",null"`
	Activity      *int       `bun:",null"`
	Respiration   *int       `bun:",null"`
	TotalScore    *int       `bun:",null"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id"`
}
