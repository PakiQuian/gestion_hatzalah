package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/websocket"
)

const ExpiryAlertDays = 30

type InventoryInstanceService struct {
	repo *repository.InventoryInstanceRepository
	hub  *websocket.Hub
}

func NewInventoryInstanceService(repo *repository.InventoryInstanceRepository) *InventoryInstanceService {
	return &InventoryInstanceService{repo: repo}
}

func (s *InventoryInstanceService) SetHub(hub *websocket.Hub) {
	s.hub = hub
}

func (s *InventoryInstanceService) BroadcastExpiringSoon(ctx context.Context) {
	if s.hub == nil {
		return
	}
	instances, err := s.repo.GetExpiringSoon(ctx, ExpiryAlertDays)
	if err != nil || len(instances) == 0 {
		return
	}
	s.hub.Broadcast("expiring_items", instances)
}

func (s *InventoryInstanceService) ListInventoryInstances(ctx context.Context, search string, status string) ([]model.InventoryInstance, error) {
	return s.repo.GetAll(ctx, search, status)
}

func (s *InventoryInstanceService) CreateInventoryInstance(ctx context.Context, instance *model.InventoryInstance) error {
	return s.repo.Create(ctx, instance)
}

func (s *InventoryInstanceService) GetInventoryInstanceByID(ctx context.Context, id int64) (*model.InventoryInstance, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *InventoryInstanceService) GetInventoryInstancesByItemFK(ctx context.Context, itemFK int64) ([]model.InventoryInstance, error) {
	return s.repo.GetByItemFK(ctx, itemFK)
}

func (s *InventoryInstanceService) GetInventoryInstancesByHeadquarterFK(ctx context.Context, headquarterFK int64) ([]model.InventoryInstance, error) {
	return s.repo.GetByHeadquarterFK(ctx, headquarterFK)
}

func (s *InventoryInstanceService) GetInventoryInstancesByInstitutionFK(ctx context.Context, institutionFK int64) ([]model.InventoryInstance, error) {
	return s.repo.GetByInstitutionFK(ctx, institutionFK)
}

func (s *InventoryInstanceService) GetInventoryInstancesByVolunteerFK(ctx context.Context, volunteerFK int64) ([]model.InventoryInstance, error) {
	return s.repo.GetByVolunteerFK(ctx, volunteerFK)
}

func (s *InventoryInstanceService) GetInventoryInstancesByStatus(ctx context.Context, status string) ([]model.InventoryInstance, error) {
	return s.repo.GetByStatus(ctx, status)
}

func (s *InventoryInstanceService) GetExpiringSoon(ctx context.Context, days int) ([]model.InventoryInstance, error) {
	return s.repo.GetExpiringSoon(ctx, days)
}

func (s *InventoryInstanceService) GetRequiringMaintenance(ctx context.Context) ([]model.InventoryInstance, error) {
	return s.repo.GetRequiringMaintenance(ctx)
}

func (s *InventoryInstanceService) UpdateInventoryInstance(ctx context.Context, instance *model.InventoryInstance) error {
	return s.repo.Update(ctx, instance)
}

func (s *InventoryInstanceService) DeleteInventoryInstance(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}

func (s *InventoryInstanceService) TransferLocation(ctx context.Context, instanceID int64, newLocationType string, newLocationID int64) error {
	return s.repo.TransferLocation(ctx, instanceID, newLocationType, newLocationID)
}
