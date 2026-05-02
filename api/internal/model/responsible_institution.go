package model

import (
	"time"

	"github.com/uptrace/bun"
)

type ResponsibleInstitution struct {
	bun.BaseModel `bun:"table:responsible_institutions,alias:ri"`
	UserFK        int64     `bun:",pk,notnull" json:"userFK"`
	InstitutionFK int64     `bun:",pk,notnull" json:"institutionFK"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`

	User        *User        `bun:"rel:belongs-to,join:user_fk=id" json:"user,omitempty"`
	Institution *Institution `bun:"rel:belongs-to,join:institution_fk=id" json:"institution,omitempty"`
}
