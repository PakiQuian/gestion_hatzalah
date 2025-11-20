package model

import (
	"time"

	"github.com/uptrace/bun"
)

type ApgarScore struct {
	bun.BaseModel `bun:"table:apgar_scores,alias:a"`
	ID            int64     `bun:",pk,autoincrement" json:"id"`
	ReportFK      int64     `bun:",notnull" json:"reportFK"`
	ScoreMinute   *int      `bun:",null" json:"scoreMinute,omitempty"`
	Appearance    *int      `bun:",null" json:"appearance,omitempty"`
	Pulse         *int      `bun:",null" json:"pulse,omitempty"`
	Grimace       *int      `bun:",null" json:"grimace,omitempty"`
	Activity      *int      `bun:",null" json:"activity,omitempty"`
	Respiration   *int      `bun:",null" json:"respiration,omitempty"`
	TotalScore    *int      `bun:",null" json:"totalScore,omitempty"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id" json:"-"`
}
