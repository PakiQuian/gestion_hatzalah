package model

import (
	"time"

	"github.com/uptrace/bun"
)

type ResponsibleHeadquarter struct {
	bun.BaseModel  `bun:"table:responsible_headquarters,alias:rh"`
	UserFK         int64     `bun:",pk,notnull" json:"userFK"`
	HeadquarterFK  int64     `bun:",pk,notnull" json:"headquarterFK"`
	CreatedAt      time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`

	User        *User        `bun:"rel:belongs-to,join:user_fk=id" json:"user,omitempty"`
	Headquarter *Headquarters `bun:"rel:belongs-to,join:headquarter_fk=id" json:"headquarter,omitempty"`
}
