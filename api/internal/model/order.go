package model

import (
	"fmt"
	"time"

	"github.com/uptrace/bun"
)

// Order statuses.
const (
	OrderStatusPending   = "pending"
	OrderStatusApproved  = "approved"
	OrderStatusRejected  = "rejected"
	OrderStatusFulfilled = "fulfilled"
	OrderStatusDelivered = "delivered"
	OrderStatusCancelled = "cancelled"
)

// CanTransitionOrderStatus reports whether moving from `from` to `to` is allowed
// by the order lifecycle. The allowed graph is:
//
//	pending   -> approved | rejected | cancelled
//	approved  -> fulfilled | rejected | cancelled
//	fulfilled -> delivered (refill orders only; enforced by service)
//	delivered -> (terminal)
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
	case OrderStatusFulfilled:
		return to == OrderStatusDelivered
	}
	return false
}

type Order struct {
	bun.BaseModel              `bun:"table:orders,alias:o"`
	ID                         int64      `bun:",pk,autoincrement" json:"id"`
	RequesterVolunteerFK       int64      `bun:",notnull" json:"requesterVolunteerFK"`
	SourceHeadquarterFK        int64      `bun:",notnull" json:"sourceHeadquarterFK"`
	DestinationVolunteerFK     *int64     `bun:",nullzero" json:"destinationVolunteerFK,omitempty"`
	DestinationInstitutionFK   *int64     `bun:",nullzero" json:"destinationInstitutionFK,omitempty"`
	DestinationHeadquarterFK   *int64     `bun:",nullzero" json:"destinationHeadquarterFK,omitempty"`
	Status                     string     `bun:",notnull,default:'pending'" json:"status"`
	RequestedAt                time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"requestedAt"`
	DecidedAt                  *time.Time `bun:",nullzero" json:"decidedAt,omitempty"`
	DecidedByUserFK            *int64     `bun:",nullzero" json:"decidedByUserFK,omitempty"`
	DecisionReason             *string    `bun:",nullzero" json:"decisionReason,omitempty"`
	FulfilledAt                *time.Time `bun:",nullzero" json:"fulfilledAt,omitempty"`
	FulfilledByUserFK          *int64     `bun:",nullzero" json:"fulfilledByUserFK,omitempty"`
	DeliveredAt                *time.Time `bun:",nullzero" json:"deliveredAt,omitempty"`
	DeliveredByUserFK          *int64     `bun:",nullzero" json:"deliveredByUserFK,omitempty"`
	Notes                      *string    `bun:",nullzero" json:"notes,omitempty"`
	DeletedAt                  *time.Time `bun:",soft_delete,nullzero" json:"deletedAt,omitempty"`
	CreatedAt                  time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt                  time.Time  `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	RequesterVolunteer      *Volunteer    `bun:"rel:belongs-to,join:requester_volunteer_fk=id" json:"requesterVolunteer,omitempty"`
	DestinationVolunteer    *Volunteer    `bun:"rel:belongs-to,join:destination_volunteer_fk=id" json:"destinationVolunteer,omitempty"`
	DestinationInstitution  *Institution  `bun:"rel:belongs-to,join:destination_institution_fk=id" json:"destinationInstitution,omitempty"`
	DestinationHeadquarter  *Headquarters `bun:"rel:belongs-to,join:destination_headquarter_fk=id" json:"destinationHeadquarter,omitempty"`
	SourceHeadquarter       *Headquarters `bun:"rel:belongs-to,join:source_headquarter_fk=id" json:"sourceHeadquarter,omitempty"`
	DecidedByUser           *User         `bun:"rel:belongs-to,join:decided_by_user_fk=id" json:"decidedByUser,omitempty"`
	FulfilledByUser         *User         `bun:"rel:belongs-to,join:fulfilled_by_user_fk=id" json:"fulfilledByUser,omitempty"`
	DeliveredByUser         *User         `bun:"rel:belongs-to,join:delivered_by_user_fk=id" json:"deliveredByUser,omitempty"`

	Lines []OrderLine `bun:"rel:has-many,join:id=order_fk" json:"lines,omitempty"`
}

// IsRefillOrder reports whether this order targets an institution or headquarter
// (as opposed to a volunteer's backpack).
func (o *Order) IsRefillOrder() bool {
	return o.DestinationInstitutionFK != nil || o.DestinationHeadquarterFK != nil
}

// ValidateDestinationFKs ensures exactly one destination FK is set.
func (o *Order) ValidateDestinationFKs() error {
	count := 0
	if o.DestinationVolunteerFK != nil {
		count++
	}
	if o.DestinationInstitutionFK != nil {
		count++
	}
	if o.DestinationHeadquarterFK != nil {
		count++
	}
	if count != 1 {
		return fmt.Errorf("exactly one destination must be set (volunteer, institution, or headquarter)")
	}
	return nil
}
