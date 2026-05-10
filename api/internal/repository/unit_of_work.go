package repository

import (
	"context"
	"errors"

	"github.com/uptrace/bun"
)

var (
	ErrTooManyVolunteers = errors.New("cannot assign more than 10 volunteers to an emergency")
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
	Roles() *RoleRepository
	Volunteers() *VolunteerRepository
	Emergencies() *EmergencyRepository
	VolunteersXEmergencies() *VolunteersXEmergencyRepository
	Reports() *ReportRepository
	VitalSigns() *VitalSignsRepository
	Injuries() *InjuriesRepository
	AppliedTreatments() *AppliedTreatmentRepository
	GlasgowComaScales() *GlasgowComaScaleRepository
	ApgarScores() *ApgarScoreRepository
	ConsumptionLogs() *ConsumptionLogRepository
	Items() *ItemRepository
	InventoryInstances() *InventoryInstanceRepository
	Orders() *OrderRepository
	OrderLines() *OrderLineRepository
	OrderFulfillments() *OrderFulfillmentRepository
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

// Roles returns a RoleRepository that uses the transaction.
func (tx *sqlTx) Roles() *RoleRepository {
	return NewRoleRepository(tx.tx)
}

// Volunteers returns a VolunteerRepository that uses the transaction.
func (tx *sqlTx) Volunteers() *VolunteerRepository {
	return NewVolunteerRepository(tx.tx)
}

// Emergencies returns an EmergencyRepository that uses the transaction.
func (tx *sqlTx) Emergencies() *EmergencyRepository {
	return NewEmergencyRepository(tx.tx)
}

// VolunteersXEmergencies returns a VolunteersXEmergencyRepository that uses the transaction.
func (tx *sqlTx) VolunteersXEmergencies() *VolunteersXEmergencyRepository {
	return NewVolunteersXEmergencyRepository(tx.tx)
}

// Reports returns a ReportRepository that uses the transaction.
func (tx *sqlTx) Reports() *ReportRepository {
	return NewReportRepository(tx.tx)
}

// VitalSigns returns a VitalSignsRepository that uses the transaction.
func (tx *sqlTx) VitalSigns() *VitalSignsRepository {
	return NewVitalSignsRepository(tx.tx)
}

// Injuries returns an InjuriesRepository that uses the transaction.
func (tx *sqlTx) Injuries() *InjuriesRepository {
	return NewInjuriesRepository(tx.tx)
}

// AppliedTreatments returns an AppliedTreatmentRepository that uses the transaction.
func (tx *sqlTx) AppliedTreatments() *AppliedTreatmentRepository {
	return NewAppliedTreatmentRepository(tx.tx)
}

// GlasgowComaScales returns a GlasgowComaScaleRepository that uses the transaction.
func (tx *sqlTx) GlasgowComaScales() *GlasgowComaScaleRepository {
	return NewGlasgowComaScaleRepository(tx.tx)
}

// ApgarScores returns an ApgarScoreRepository that uses the transaction.
func (tx *sqlTx) ApgarScores() *ApgarScoreRepository {
	return NewApgarScoreRepository(tx.tx)
}

// ConsumptionLogs returns a ConsumptionLogRepository that uses the transaction.
func (tx *sqlTx) ConsumptionLogs() *ConsumptionLogRepository {
	return NewConsumptionLogRepository(tx.tx)
}

// Items returns an ItemRepository that uses the transaction.
func (tx *sqlTx) Items() *ItemRepository {
	return NewItemRepository(tx.tx)
}

// InventoryInstances returns an InventoryInstanceRepository that uses the transaction.
func (tx *sqlTx) InventoryInstances() *InventoryInstanceRepository {
	return NewInventoryInstanceRepository(tx.tx)
}

// Orders returns an OrderRepository that uses the transaction.
func (tx *sqlTx) Orders() *OrderRepository {
	return NewOrderRepository(tx.tx)
}

// OrderLines returns an OrderLineRepository that uses the transaction.
func (tx *sqlTx) OrderLines() *OrderLineRepository {
	return NewOrderLineRepository(tx.tx)
}

// OrderFulfillments returns an OrderFulfillmentRepository that uses the transaction.
func (tx *sqlTx) OrderFulfillments() *OrderFulfillmentRepository {
	return NewOrderFulfillmentRepository(tx.tx)
}
