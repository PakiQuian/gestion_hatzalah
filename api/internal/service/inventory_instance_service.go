package service

import (
	"context"
	"gestion-hatzalah/internal/logger"
	"gestion-hatzalah/internal/mailer"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

const ExpiryAlertDays = 30

type InventoryInstanceService struct {
	repo     *repository.InventoryInstanceRepository
	mailer   mailer.Mailer
	userRepo *repository.UserRepository
}

func NewInventoryInstanceService(
	repo *repository.InventoryInstanceRepository,
	m mailer.Mailer,
	userRepo *repository.UserRepository,
) *InventoryInstanceService {
	return &InventoryInstanceService{repo: repo, mailer: m, userRepo: userRepo}
}

// NotifyAlerts queries expiring and maintenance-due items and sends a digest
// email to every volunteer. Intended to be called from a daily scheduled job.
func (s *InventoryInstanceService) NotifyAlerts(ctx context.Context) {
	expiring, err := s.repo.GetExpiringSoon(ctx, ExpiryAlertDays)
	if err != nil {
		logger.Error("NotifyAlerts: GetExpiringSoon: %v", err)
		return
	}
	maintenance, err := s.repo.GetRequiringMaintenance(ctx)
	if err != nil {
		logger.Error("NotifyAlerts: GetRequiringMaintenance: %v", err)
		return
	}

	if len(expiring) == 0 && len(maintenance) == 0 {
		return
	}

	emails, err := s.userRepo.GetVolunteerEmails(ctx)
	if err != nil {
		logger.Error("NotifyAlerts: GetVolunteerEmails: %v", err)
		return
	}
	if len(emails) == 0 {
		return
	}

	body := mailer.InventoryAlertsHTML(expiring, maintenance)
	subject := "Hatzalah — Alertas de inventario"

	for _, email := range emails {
		if err := s.mailer.Send(email, subject, body); err != nil {
			logger.Error("NotifyAlerts: send to %s: %v", email, err)
		}
	}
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
