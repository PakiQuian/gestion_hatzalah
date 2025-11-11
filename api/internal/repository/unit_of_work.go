package repository

import (
	"context"

	"github.com/uptrace/bun"
)

// UnitOfWork defines an interface for a unit of work that manages repositories and transactions.
type UnitOfWork interface {
	Begin() (Tx, error)
}

// Tx defines an interface for a transaction.
type Tx interface {
	Commit() error
	Rollback() error
	Users() *UserRepository
	Volunteers() *VolunteerRepository
}

// sqlUnitOfWork is an implementation of UnitOfWork for a SQL database.
type sqlUnitOfWork struct {
	db *bun.DB
}

// NewUnitOfWork creates a new instance of sqlUnitOfWork.
func NewUnitOfWork(db *bun.DB) UnitOfWork {
	return &sqlUnitOfWork{db: db}
}

// Begin starts a new transaction.
func (uow *sqlUnitOfWork) Begin() (Tx, error) {
	tx, err := uow.db.BeginTx(context.Background(), nil)
	if err != nil {
		return nil, err
	}
	return &sqlTx{tx: tx}, nil
}

// sqlTx is an implementation of Tx for a SQL transaction.
type sqlTx struct {
	tx bun.Tx
}

// Commit commits the transaction.
func (tx *sqlTx) Commit() error {
	return tx.tx.Commit()
}

// Rollback rolls back the transaction.
func (tx *sqlTx) Rollback() error {
	return tx.tx.Rollback()
}

// Users returns a UserRepository that uses the transaction.
func (tx *sqlTx) Users() *UserRepository {
	return NewUserRepository(tx.tx)
}

// Volunteers returns a VolunteerRepository that uses the transaction.
func (tx *sqlTx) Volunteers() *VolunteerRepository {
	return NewVolunteerRepository(tx.tx)
}
