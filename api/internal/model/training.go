package model

import (
	"time"

	"github.com/uptrace/bun"
)

type TrainingPhase struct {
	bun.BaseModel `bun:"table:training_phases,alias:tp"`
	ID            int16  `bun:",pk,autoincrement" json:"id"`
	Name          string `bun:",notnull" json:"name"`
	Description   string `json:"description"`
	DisplayOrder  int16  `bun:"display_order,notnull" json:"displayOrder"`
	Required      bool   `bun:",notnull" json:"required"`
}

type VolunteerTrainingProgress struct {
	bun.BaseModel `bun:"table:volunteer_training_progress,alias:vtp"`
	ID            int64     `bun:",pk,autoincrement" json:"id"`
	VolunteerFK   int64     `bun:"volunteer_fk,notnull" json:"volunteerFK"`
	PhaseFK       int16     `bun:"phase_fk,notnull" json:"phaseFK"`
	CompletedAt   time.Time `bun:"completed_at,notnull,default:current_timestamp" json:"completedAt"`
	Notes         string    `json:"notes"`
	CompletedByFK int64     `bun:"completed_by_fk,notnull" json:"completedByFK"`

	Phase       *TrainingPhase `bun:"rel:belongs-to,join:phase_fk=id" json:"phase,omitempty"`
	CompletedBy *User          `bun:"rel:belongs-to,join:completed_by_fk=id" json:"completedBy,omitempty"`
}
