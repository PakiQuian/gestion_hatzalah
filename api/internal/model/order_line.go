package model

import (
	"time"

	"github.com/uptrace/bun"
)

type OrderLine struct {
	bun.BaseModel          `bun:"table:order_lines,alias:ol"`
	ID                     int64     `bun:",pk,autoincrement" json:"id"`
	OrderFK                int64     `bun:",notnull" json:"orderFK"`
	ItemFK                 int64     `bun:",notnull" json:"itemFK"`
	RequestedQuantity      float64   `bun:",notnull" json:"requestedQuantity"`
	UnitOfMeasureSnapshot  string    `bun:",notnull,default:'unit'" json:"unitOfMeasureSnapshot"`
	CreatedAt              time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt              time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	Order        *Order              `bun:"rel:belongs-to,join:order_fk=id" json:"-"`
	Item         *Item               `bun:"rel:belongs-to,join:item_fk=id" json:"item,omitempty"`
	Fulfillments []OrderFulfillment  `bun:"rel:has-many,join:id=order_line_fk" json:"fulfillments,omitempty"`
}
