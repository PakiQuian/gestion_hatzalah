package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Emergency struct {
	bun.BaseModel `bun:"table:emergencies,alias:e"`
	ID            int64     `bun:",pk,autoincrement" json:"id"`
	Address       string    `bun:",notnull" json:"address"`
	DateTime      time.Time `bun:"column:datetime,notnull" json:"dateTime"`
	ReportFK      *int64    `bun:",nullzero" json:"reportFK,omitempty"`

	// Patient information (denormalized)
	PatientName     string `bun:",notnull" json:"patientName"`
	PatientLastname string `bun:",notnull" json:"patientLastName"`
	PatientAge      int    `bun:",notnull" json:"patientAge"`
	PatientDNI      string `bun:",notnull" json:"patientDNI"`
	PatientSex      string `bun:",notnull" json:"patientSex"`
	PatientPhone    string `bun:",notnull" json:"patientPhone"`

	// Emergency service details
	TriageLevel        int        `bun:"triage_level,notnull" json:"triageLevel"`
	CallReason         string     `bun:",notnull" json:"callReason"`
	ArrivalDateTime    *time.Time `bun:"column:arrival_datetime,nullzero" json:"arrivalDateTime,omitempty"`
	EndServiceDateTime *time.Time `bun:"column:end_service_datetime,nullzero" json:"endServiceDateTime,omitempty"`
	Active             bool       `bun:",notnull,default:true" json:"active"`

	DeletedAt *time.Time `bun:",soft_delete,nullzero" json:"deletedAt,omitempty"`
	CreatedAt time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con Report
	Report *Report `bun:"rel:belongs-to,join:report_fk=id" json:"report,omitempty"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	VolunteersXEmergencies []VolunteersXEmergency `bun:"rel:has-many,join:id=emergency_fk" json:"volunteersXEmergencies,omitempty"`
}
