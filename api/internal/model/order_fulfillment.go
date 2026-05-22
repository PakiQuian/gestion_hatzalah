package model

import (
	"time"

	"github.com/uptrace/bun"
)

type OrderFulfillment struct {
	bun.BaseModel        `bun:"table:order_fulfillments,alias:of"`
	ID                   int64     `bun:",pk,autoincrement" json:"id"`
	OrderLineFK          int64     `bun:",notnull" json:"orderLineFK"`
	InventoryInstanceFK  int64     `bun:",notnull" json:"inventoryInstanceFK"`
	QuantityTransferred  float64   `bun:",notnull" json:"quantityTransferred"`
	CreatedByUserFK      *int64    `bun:",nullzero" json:"createdByUserFK,omitempty"`
	CreatedAt            time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt            time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	OrderLine         *OrderLine         `bun:"rel:belongs-to,join:order_line_fk=id" json:"-"`
	InventoryInstance *InventoryInstance `bun:"rel:belongs-to,join:inventory_instance_fk=id" json:"inventoryInstance,omitempty"`
	CreatedByUser     *User              `bun:"rel:belongs-to,join:created_by_user_fk=id" json:"createdByUser,omitempty"`
}
