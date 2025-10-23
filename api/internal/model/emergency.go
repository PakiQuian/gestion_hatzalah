package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Emergency struct {
	bun.BaseModel `bun:"table:emergencies,alias:e"`
	ID            int64     `bun:",pk,autoincrement"`
	Address       string    `bun:",notnull"`
	DateTime      time.Time `bun:",notnull"`
	ReportFK      int64     `bun:",notnull"`

	// Patient information (denormalized)
	PatientName     string `bun:",notnull"`
	PatientLastname string `bun:",notnull"`
	PatientAge      int    `bun:",notnull"`
	PatientDNI      string `bun:",notnull"`
	PatientSex      string `bun:",notnull"`
	PatientPhone    string `bun:",notnull"`

	// Emergency service details
	CallReason         string     `bun:",notnull"`
	ArrivalDateTime    *time.Time `bun:",nullzero"`
	EndServiceDateTime *time.Time `bun:",nullzero"`

	CreatedAt time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	VolunteersXEmergencies []VolunteersXEmergency `bun:"rel:has-many,join:id=emergency_fk"`
}
