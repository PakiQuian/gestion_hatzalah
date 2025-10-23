package model

import (
	"time"

	"github.com/uptrace/bun"
)

type Report struct {
	bun.BaseModel       `bun:"table:reports,alias:r"`
	ID                  int64     `bun:",pk,autoincrement"`
	ReportNumber        string    `bun:",unique,notnull"`
	GeneralImpression   string    `bun:",notnull"`
	MainComplaint       string    `bun:",notnull"`
	Allergies           string    `bun:",notnull"`
	PastHistory         string    `bun:",notnull"`
	CurrentMedications  string    `bun:",notnull"`
	LastIntake          string    `bun:",notnull"`
	PriorEvents         string    `bun:",notnull"`
	TransferMade        string    `bun:",notnull"`
	TransferDestination string    `bun:",notnull"`
	AmbulancePresent    string    `bun:",notnull"`
	RefusalOfCare       string    `bun:",notnull"`
	GeneralObservations string    `bun:",notnull"`
	CreatedAt           time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt           time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	ApgarScores       []ApgarScore       `bun:"rel:has-many,join:id=report_fk"`
	Injuries          []Injuries         `bun:"rel:has-many,join:id=report_fk"`
	Emergencies       []Emergency        `bun:"rel:has-many,join:id=report_fk"`
	VitalSigns        []VitalSign        `bun:"rel:has-many,join:id=report_fk"`
	AppliedTreatments []AppliedTreatment `bun:"rel:has-many,join:id=report_fk"`
	GlasgowComaScales []GlasgowComaScale `bun:"rel:has-many,join:id=report_fk"`
}
