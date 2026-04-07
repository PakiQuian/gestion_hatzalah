package model

import (
	"time"

	"github.com/uptrace/bun"
)

type ItemRequest struct {
	bun.BaseModel        `bun:"table:item_requests,alias:ir"`
	ID                   int64     `bun:",pk,autoincrement"           json:"id"`
	RequesterVolunteerFK int64     `bun:",notnull"                    json:"requesterVolunteerFK"`
	SourceHeadquarterFK  int64     `bun:",notnull"                    json:"sourceHeadquarterFK"`
	ItemFK               int64     `bun:",notnull"                    json:"itemFK"`
	Quantity             int       `bun:",notnull"                    json:"quantity"`
	RequestDate          time.Time `bun:",notnull"                    json:"requestDate"`
	IsReady              bool      `bun:",notnull,default:false"      json:"isReady"`
	CreatedAt            time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt            time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	RequesterVolunteer *Volunteer    `bun:"rel:belongs-to,join:requester_volunteer_fk=id" json:"requesterVolunteer,omitempty"`
	SourceHeadquarter  *Headquarters `bun:"rel:belongs-to,join:source_headquarter_fk=id"  json:"sourceHeadquarter,omitempty"`
	Item               *Item         `bun:"rel:belongs-to,join:item_fk=id"                json:"item,omitempty"`
}
