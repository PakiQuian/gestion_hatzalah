package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Injuries struct {
	bun.BaseModel `bun:"table:injuries,alias:i"`
	ID            int64     `bun:",pk,autoincrement" json:"id"`
	ReportFK      int64     `bun:",notnull" json:"reportFK"`
	InjuryType    string    `bun:",notnull" json:"injuryType"`
	Location      string    `bun:",notnull" json:"location"`
	Description   string    `bun:",notnull" json:"description"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id" json:"-"`
}
