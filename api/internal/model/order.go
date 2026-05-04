package model

import (
	"time"

	"github.com/uptrace/bun"
)

// Order statuses.
const (
	OrderStatusPending   = "pending"
	OrderStatusApproved  = "approved"
	OrderStatusRejected  = "rejected"
	OrderStatusFulfilled = "fulfilled"
	OrderStatusCancelled = "cancelled"
)

// CanTransitionOrderStatus reports whether moving from `from` to `to` is allowed
// by the order lifecycle. The allowed graph is:
//
//	pending   -> approved | rejected | cancelled
//	approved  -> fulfilled | rejected | cancelled
//	fulfilled -> (terminal)
//	rejected  -> (terminal)
//	cancelled -> (terminal)
func CanTransitionOrderStatus(from, to string) bool {
	switch from {
	case OrderStatusPending:
		return to == OrderStatusApproved ||
			to == OrderStatusRejected ||
			to == OrderStatusCancelled
	case OrderStatusApproved:
		return to == OrderStatusFulfilled ||
			to == OrderStatusRejected ||
			to == OrderStatusCancelled
	}
	return false
}

type Order struct {
	bun.BaseModel          `bun:"table:orders,alias:o"`
	ID                     int64      `bun:",pk,autoincrement" json:"id"`
	RequesterVolunteerFK   int64      `bun:",notnull" json:"requesterVolunteerFK"`
	SourceHeadquarterFK    int64      `bun:",notnull" json:"sourceHeadquarterFK"`
	DestinationVolunteerFK int64      `bun:",notnull" json:"destinationVolunteerFK"`
	Status                 string     `bun:",notnull,default:'pending'" json:"status"`
	RequestedAt            time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"requestedAt"`
	DecidedAt              *time.Time `bun:",nullzero" json:"decidedAt,omitempty"`
	DecidedByUserFK        *int64     `bun:",nullzero" json:"decidedByUserFK,omitempty"`
	DecisionReason         *string    `bun:",nullzero" json:"decisionReason,omitempty"`
	FulfilledAt            *time.Time `bun:",nullzero" json:"fulfilledAt,omitempty"`
	FulfilledByUserFK      *int64     `bun:",nullzero" json:"fulfilledByUserFK,omitempty"`
	Notes                  *string    `bun:",nullzero" json:"notes,omitempty"`
	CreatedAt              time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt              time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	RequesterVolunteer   *Volunteer    `bun:"rel:belongs-to,join:requester_volunteer_fk=id" json:"requesterVolunteer,omitempty"`
	DestinationVolunteer *Volunteer    `bun:"rel:belongs-to,join:destination_volunteer_fk=id" json:"destinationVolunteer,omitempty"`
	SourceHeadquarter    *Headquarters `bun:"rel:belongs-to,join:source_headquarter_fk=id" json:"sourceHeadquarter,omitempty"`
	DecidedByUser        *User         `bun:"rel:belongs-to,join:decided_by_user_fk=id" json:"decidedByUser,omitempty"`
	FulfilledByUser      *User         `bun:"rel:belongs-to,join:fulfilled_by_user_fk=id" json:"fulfilledByUser,omitempty"`

	Lines []OrderLine `bun:"rel:has-many,join:id=order_fk" json:"lines,omitempty"`
}
