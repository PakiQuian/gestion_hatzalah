package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Injuries struct {
	bun.BaseModel `bun:"table:injuries,alias:i"`
	ID            int64     `bun:",pk,autoincrement"`
	ReportFK      int64     `bun:",notnull"`
	InjuryType    string    `bun:",notnull"`
	Location      string    `bun:",notnull"`
	Description   string    `bun:",notnull"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id"`
}
