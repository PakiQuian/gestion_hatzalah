package model

import (
	"time"

	"github.com/uptrace/bun"
)

type VolunteersXEmergency struct {
	bun.BaseModel `bun:"table:volunteers_x_emergencies,alias:vxe"`
	VolunteerFK   int64     `bun:",pk,notnull"`
	EmergencyFK   int64     `bun:",pk,notnull"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con Volunteer
	Volunteer *Volunteer `bun:"rel:belongs-to,join:volunteer_fk=id"`

	// Relación con Emergency
	Emergency *Emergency `bun:"rel:belongs-to,join:emergency_fk=id"`
}
