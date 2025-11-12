package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Report struct {
	bun.BaseModel       `bun:"table:reports,alias:r"`
	ID                  int64     `bun:",pk,autoincrement" json:"id"`
	ReportNumber        string    `bun:",unique,notnull" json:"reportNumber"`
	GeneralImpression   string    `bun:",notnull" json:"generalImpression"`
	MainComplaint       string    `bun:",notnull" json:"mainComplaint"`
	Allergies           string    `bun:",notnull" json:"allergies"`
	PastHistory         string    `bun:",notnull" json:"pastHistory"`
	CurrentMedications  string    `bun:",notnull" json:"currentMedications"`
	LastIntake          string    `bun:",notnull" json:"lastIntake"`
	PriorEvents         string    `bun:",notnull" json:"priorEvents"`
	TransferMade        string    `bun:",notnull" json:"transferMade"`
	TransferDestination string    `bun:",notnull" json:"transferDestination"`
	AmbulancePresent    string    `bun:",notnull" json:"ambulancePresent"`
	RefusalOfCare       string    `bun:",notnull" json:"refusalOfCare"`
	GeneralObservations string    `bun:",notnull" json:"generalObservations"`
	CreatedAt           time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt           time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	ApgarScores       []ApgarScore       `bun:"rel:has-many,join:id=report_fk" json:"apgarScores,omitempty"`
	Injuries          []Injuries         `bun:"rel:has-many,join:id=report_fk" json:"injuries,omitempty"`
	Emergencies       []Emergency        `bun:"rel:has-many,join:id=report_fk" json:"emergencies,omitempty"`
	VitalSigns        []VitalSign        `bun:"rel:has-many,join:id=report_fk" json:"vitalSigns,omitempty"`
	AppliedTreatments []AppliedTreatment `bun:"rel:has-many,join:id=report_fk" json:"appliedTreatments,omitempty"`
	GlasgowComaScales []GlasgowComaScale `bun:"rel:has-many,join:id=report_fk" json:"glasgowComaScales,omitempty"`
}
