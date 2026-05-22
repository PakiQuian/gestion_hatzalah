package model

import "github.com/uptrace/bun"

type Role struct {
	bun.BaseModel `bun:"table:roles,alias:r"`
	ID            int16  `bun:",pk,autoincrement" json:"id"`
	Name          string `bun:",unique,notnull" json:"name"`
}

type UserRole struct {
	bun.BaseModel `bun:"table:user_roles,alias:ur"`
	UserID        int64 `bun:",pk,notnull" json:"userId"`
	RoleID        int16 `bun:",pk,notnull" json:"roleId"`
	Role          *Role `bun:"rel:belongs-to,join:role_id=id" json:"role,omitempty"`
}
