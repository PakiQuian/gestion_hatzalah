package model

import (
	"time"

	"github.com/uptrace/bun"
)

type ItemRequest struct {
	bun.BaseModel        `bun:"table:item_requests,alias:ir"`
	ID                   int64     `bun:",pk,autoincrement"`
	RequesterVolunteerFK int64     `bun:",notnull"`
	SourceHeadquarterFK  int64     `bun:",notnull"`
	ItemFK               int64     `bun:",notnull"`
	Quantity             int       `bun:",notnull"`
	RequestDate          time.Time `bun:",notnull"`
	IsReady              bool      `bun:",notnull,default:false"`
	CreatedAt            time.Time `bun:",nullzero,notnull,default:current_timestamp"`
	UpdatedAt            time.Time `bun:",nullzero,notnull,default:current_timestamp"`

	// Relación con Volunteer
	RequesterVolunteer *Volunteer `bun:"rel:belongs-to,join:requester_volunteer_fk=id"`

	// Relación con Headquarters
	SourceHeadquarter *Headquarters `bun:"rel:belongs-to,join:source_headquarter_fk=id"`

	// Relación con Item
	Item *Item `bun:"rel:belongs-to,join:item_fk=id"`
}
