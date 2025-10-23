package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type InventoryInstanceRepository struct {
	db *bun.DB
}

func NewInventoryInstanceRepository(db *bun.DB) *InventoryInstanceRepository {
	return &InventoryInstanceRepository{db: db}
}

func (r *InventoryInstanceRepository) GetAll(ctx context.Context) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) Create(ctx context.Context, instance *model.InventoryInstance) error {
	// Validar que solo un FK de ubicación esté establecido
	if err := instance.ValidateLocationFKs(); err != nil {
		return err
	}

	_, err := r.db.NewInsert().Model(instance).Exec(ctx)
	return err
}

func (r *InventoryInstanceRepository) GetByID(ctx context.Context, id int64) (*model.InventoryInstance, error) {
	var instance model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instance).
		Relation("Item").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &instance, nil
}

func (r *InventoryInstanceRepository) GetByItemFK(ctx context.Context, itemFK int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.item_fk = ?", itemFK).
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetByHeadquarterFK(ctx context.Context, headquarterFK int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.headquarter_fk = ?", headquarterFK).
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetByInstitutionFK(ctx context.Context, institutionFK int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.institution_fk = ?", institutionFK).
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetByVolunteerFK(ctx context.Context, volunteerFK int64) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.volunteer_fk = ?", volunteerFK).
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetByStatus(ctx context.Context, status string) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.status = ?", status).
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetExpiringSoon(ctx context.Context, days int) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.expiration_date <= NOW() + INTERVAL ? DAY", days).
		Where("ii.expiration_date IS NOT NULL").
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) GetRequiringMaintenance(ctx context.Context) ([]model.InventoryInstance, error) {
	var instances []model.InventoryInstance
	err := r.db.NewSelect().
		Model(&instances).
		Relation("Item").
		Relation("Headquarter").
		Relation("Institution").
		Relation("Volunteer").
		Relation("ConsumptionLogs").
		Where("ii.next_maintenance <= NOW()").
		Where("ii.next_maintenance IS NOT NULL").
		Scan(ctx)
	return instances, err
}

func (r *InventoryInstanceRepository) Update(ctx context.Context, instance *model.InventoryInstance) error {
	// Validar que solo un FK de ubicación esté establecido
	if err := instance.ValidateLocationFKs(); err != nil {
		return err
	}

	_, err := r.db.NewUpdate().Model(instance).Where("id = ?", instance.ID).Exec(ctx)
	return err
}

func (r *InventoryInstanceRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.InventoryInstance)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}

// TransferLocation transfiere una instancia de inventario de una ubicación a otra
func (r *InventoryInstanceRepository) TransferLocation(ctx context.Context, instanceID int64, newLocationType string, newLocationID int64) error {
	instance, err := r.GetByID(ctx, instanceID)
	if err != nil {
		return err
	}

	// Establecer nueva ubicación
	instance.SetLocationFK(newLocationType, newLocationID)

	// Actualizar en la base de datos
	return r.Update(ctx, instance)
}
