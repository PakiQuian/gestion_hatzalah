package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Report struct {
	bun.BaseModel           `bun:"table:reports,alias:r"`
	ID                      int64      `bun:",pk,autoincrement" json:"id"`
	ReportNumber            string     `bun:",unique,notnull" json:"reportNumber"`
	EmergencyFK             int64      `bun:",notnull,unique" json:"emergencyFK"`
	ReporterVolunteerFK     *int64     `bun:",nullzero" json:"reporterVolunteerFK,omitempty"`
	GeneralImpression       string     `bun:",notnull" json:"generalImpression"`
	MainComplaint           string     `bun:",notnull" json:"mainComplaint"`
	Allergies               string     `bun:",notnull" json:"allergies"`
	PastHistory             string     `bun:",notnull" json:"pastHistory"`
	CurrentMedications      string     `bun:",notnull" json:"currentMedications"`
	LastIntake              string     `bun:",notnull" json:"lastIntake"`
	PriorEvents             string     `bun:",notnull" json:"priorEvents"`
	TransferMade            string     `bun:",notnull" json:"transferMade"`
	TransferDestination     string     `bun:",notnull" json:"transferDestination"`
	AmbulancePresent        string     `bun:",notnull" json:"ambulancePresent"`
	RefusalOfCare           string     `bun:",notnull" json:"refusalOfCare"`
	GeneralObservations     string     `bun:",notnull" json:"generalObservations"`
	InsumosCompletionStatus string     `bun:",notnull,default:'pending'" json:"insumosCompletionStatus"`
	InsumosCompletedAt      *time.Time `bun:",nullzero" json:"insumosCompletedAt,omitempty"`
	SignatureImagePath      *string    `bun:"signature_image_path" json:"signatureImagePath,omitempty"`
	DeletedAt               *time.Time `bun:",soft_delete,nullzero" json:"deletedAt,omitempty"`
	CreatedAt               time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt               time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relación con Emergency (belongs-to)
	Emergency *Emergency `bun:"rel:belongs-to,join:emergency_fk=id" json:"emergency,omitempty"`

	// Relación con el voluntario reporter
	ReporterVolunteer *Volunteer `bun:"rel:belongs-to,join:reporter_volunteer_fk=id" json:"reporterVolunteer,omitempty"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	ApgarScores       []ApgarScore       `bun:"rel:has-many,join:id=report_fk" json:"apgarScores,omitempty"`
	Injuries          []Injuries         `bun:"rel:has-many,join:id=report_fk" json:"injuries,omitempty"`
	VitalSigns        []VitalSign        `bun:"rel:has-many,join:id=report_fk" json:"vitalSigns,omitempty"`
	AppliedTreatments []AppliedTreatment `bun:"rel:has-many,join:id=report_fk" json:"appliedTreatments,omitempty"`
	GlasgowComaScales []GlasgowComaScale `bun:"rel:has-many,join:id=report_fk" json:"glasgowComaScales,omitempty"`
}
