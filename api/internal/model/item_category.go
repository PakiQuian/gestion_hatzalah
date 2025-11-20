package model

import (
	"time"

	"github.com/uptrace/bun"
)

type ItemCategory struct {
	bun.BaseModel `bun:"table:item_categories,alias:ic"`
	ID            int64     `bun:",pk,autoincrement" json:"id"`
	Name          string    `bun:",notnull" json:"name"`
	CreatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"createdAt"`
	UpdatedAt     time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updatedAt"`

	// Relaciones inversas (solo se cargan cuando se hace JOIN explícito)
	Items []Item `bun:"rel:has-many,join:id=item_category_fk" json:"items,omitempty"`
}
