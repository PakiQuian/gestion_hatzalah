package service

import (
	"context"
	"fmt"
	"gestion-hatzalah/internal/logger"
	"gestion-hatzalah/internal/mailer"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

const ExpiryAlertDays = 30

type InventoryInstanceService struct {
	repo        *repository.InventoryInstanceRepository
	mailer      mailer.Mailer
	userRepo    *repository.UserRepository
	itemRepo    *repository.ItemRepository
	frontendURL string
}

func NewInventoryInstanceService(
	repo *repository.InventoryInstanceRepository,
	m mailer.Mailer,
	userRepo *repository.UserRepository,
	itemRepo *repository.ItemRepository,
	frontendURL string,
) *InventoryInstanceService {
	return &InventoryInstanceService{repo: repo, mailer: m, userRepo: userRepo, itemRepo: itemRepo, frontendURL: frontendURL}
}

// NotifyAlerts sends each volunteer a digest of only their own expiring/maintenance items.
// Intended to be called from a daily scheduled job.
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

	emailMap, err := s.userRepo.GetVolunteerEmailMap(ctx)
	if err != nil {
		logger.Error("NotifyAlerts: GetVolunteerEmailMap: %v", err)
		return
	}
	if len(emailMap) == 0 {
		return
	}

	// Group by VolunteerFK
	volExpiring := make(map[int64][]model.InventoryInstance)
	for _, ii := range expiring {
		if ii.VolunteerFK != nil {
			volExpiring[*ii.VolunteerFK] = append(volExpiring[*ii.VolunteerFK], ii)
		}
	}
	volMaintenance := make(map[int64][]model.InventoryInstance)
	for _, ii := range maintenance {
		if ii.VolunteerFK != nil {
			volMaintenance[*ii.VolunteerFK] = append(volMaintenance[*ii.VolunteerFK], ii)
		}
	}

	// Collect all volunteer IDs that have at least one alert
	volIDs := make(map[int64]struct{})
	for id := range volExpiring {
		volIDs[id] = struct{}{}
	}
	for id := range volMaintenance {
		volIDs[id] = struct{}{}
	}

	subject := "Hatzalah — Alertas de inventario personal"
	for volID := range volIDs {
		email, ok := emailMap[volID]
		if !ok {
			continue
		}
		inventoryURL := fmt.Sprintf("%s/insumos?location_type=voluntario&location_id=%d", s.frontendURL, volID)
		body := mailer.InventoryAlertsPersonalHTML(volExpiring[volID], volMaintenance[volID], inventoryURL)
		if err := s.mailer.Send(email, subject, body); err != nil {
			logger.Error("NotifyAlerts: send to %s: %v", email, err)
		}
	}
}

// NotifyLocationAlerts sends scoped alert emails to responsibles of each
// sede and institution that has expiring or maintenance-due inventory.
func (s *InventoryInstanceService) NotifyLocationAlerts(ctx context.Context) {
	expiring, err := s.repo.GetExpiringSoon(ctx, ExpiryAlertDays)
	if err != nil {
		logger.Error("NotifyLocationAlerts: GetExpiringSoon: %v", err)
		return
	}
	maintenance, err := s.repo.GetRequiringMaintenance(ctx)
	if err != nil {
		logger.Error("NotifyLocationAlerts: GetRequiringMaintenance: %v", err)
		return
	}

	if len(expiring) == 0 && len(maintenance) == 0 {
		return
	}

	// Group by HeadquarterFK
	hqExpiring := make(map[int64][]model.InventoryInstance)
	hqMaintenance := make(map[int64][]model.InventoryInstance)
	for _, ii := range expiring {
		if ii.HeadquarterFK != nil {
			hqExpiring[*ii.HeadquarterFK] = append(hqExpiring[*ii.HeadquarterFK], ii)
		}
	}
	for _, ii := range maintenance {
		if ii.HeadquarterFK != nil {
			hqMaintenance[*ii.HeadquarterFK] = append(hqMaintenance[*ii.HeadquarterFK], ii)
		}
	}

	// Group by InstitutionFK
	instExpiring := make(map[int64][]model.InventoryInstance)
	instMaintenance := make(map[int64][]model.InventoryInstance)
	for _, ii := range expiring {
		if ii.InstitutionFK != nil {
			instExpiring[*ii.InstitutionFK] = append(instExpiring[*ii.InstitutionFK], ii)
		}
	}
	for _, ii := range maintenance {
		if ii.InstitutionFK != nil {
			instMaintenance[*ii.InstitutionFK] = append(instMaintenance[*ii.InstitutionFK], ii)
		}
	}

	// Collect all unique HQ IDs
	hqIDs := make(map[int64]struct{})
	for id := range hqExpiring {
		hqIDs[id] = struct{}{}
	}
	for id := range hqMaintenance {
		hqIDs[id] = struct{}{}
	}

	for hqID := range hqIDs {
		emails, err := s.userRepo.GetResponsibleEmailsByHeadquarterFK(ctx, hqID)
		if err != nil {
			logger.Error("NotifyLocationAlerts: GetResponsibleEmailsByHeadquarterFK(%d): %v", hqID, err)
			continue
		}
		if len(emails) == 0 {
			continue
		}

		locationName := "Sede"
		exp := hqExpiring[hqID]
		if len(exp) > 0 && exp[0].Headquarter != nil {
			locationName = "Sede: " + exp[0].Headquarter.Name
		} else {
			mnt := hqMaintenance[hqID]
			if len(mnt) > 0 && mnt[0].Headquarter != nil {
				locationName = "Sede: " + mnt[0].Headquarter.Name
			}
		}

		inventoryURL := fmt.Sprintf("%s/insumos?location_type=sede&location_id=%d", s.frontendURL, hqID)
		body := mailer.InventoryAlertsHTMLForLocation(hqExpiring[hqID], hqMaintenance[hqID], locationName, inventoryURL)
		subject := "Hatzalah — Alertas de inventario: " + locationName

		for _, email := range emails {
			if err := s.mailer.Send(email, subject, body); err != nil {
				logger.Error("NotifyLocationAlerts: send to %s: %v", email, err)
			}
		}
	}

	// Collect all unique institution IDs
	instIDs := make(map[int64]struct{})
	for id := range instExpiring {
		instIDs[id] = struct{}{}
	}
	for id := range instMaintenance {
		instIDs[id] = struct{}{}
	}

	for instID := range instIDs {
		emails, err := s.userRepo.GetResponsibleEmailsByInstitutionFK(ctx, instID)
		if err != nil {
			logger.Error("NotifyLocationAlerts: GetResponsibleEmailsByInstitutionFK(%d): %v", instID, err)
			continue
		}
		if len(emails) == 0 {
			continue
		}

		locationName := "Institución"
		exp := instExpiring[instID]
		if len(exp) > 0 && exp[0].Institution != nil {
			locationName = "Institución: " + exp[0].Institution.Name
		} else {
			mnt := instMaintenance[instID]
			if len(mnt) > 0 && mnt[0].Institution != nil {
				locationName = "Institución: " + mnt[0].Institution.Name
			}
		}

		inventoryURL := fmt.Sprintf("%s/insumos?location_type=institucion&location_id=%d", s.frontendURL, instID)
		body := mailer.InventoryAlertsHTMLForLocation(instExpiring[instID], instMaintenance[instID], locationName, inventoryURL)
		subject := "Hatzalah — Alertas de inventario: " + locationName

		for _, email := range emails {
			if err := s.mailer.Send(email, subject, body); err != nil {
				logger.Error("NotifyLocationAlerts: send to %s: %v", email, err)
			}
		}
	}
}

func (s *InventoryInstanceService) ListInventoryInstances(ctx context.Context, search string, status string, headquarterFK, institutionFK, volunteerFK *int64) ([]model.InventoryInstance, error) {
	return s.repo.GetAll(ctx, search, status, headquarterFK, institutionFK, volunteerFK)
}

func (s *InventoryInstanceService) GetInventoryForUser(ctx context.Context, userID int64, search, status string, headquarterFK, institutionFK, volunteerFK *int64) ([]model.InventoryInstance, error) {
	return s.repo.GetForUserScope(ctx, userID, search, status, headquarterFK, institutionFK, volunteerFK)
}

func (s *InventoryInstanceService) CreateInventoryInstance(ctx context.Context, instance *model.InventoryInstance) error {
	if instance.RemainingQuantity == nil {
		item, err := s.itemRepo.GetByID(ctx, instance.ItemFK)
		if err == nil {
			qty := item.InitialRemainingQuantity()
			instance.RemainingQuantity = &qty
		}
	}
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

// LowStockForVolunteer returns backpack items that are at/below their low_stock_threshold.
func (s *InventoryInstanceService) LowStockForVolunteer(ctx context.Context, volunteerFK int64) ([]model.InventoryInstance, error) {
	return s.repo.LowStockForVolunteer(ctx, volunteerFK)
}

// LowStockByHeadquarter returns aggregate per-(item, headquarter) low stock rows.
func (s *InventoryInstanceService) LowStockByHeadquarter(ctx context.Context) ([]model.LowStockAggregate, error) {
	return s.repo.LowStockByHeadquarter(ctx)
}

// NotifyLowStockAlerts emits per-volunteer and per-HQ low-stock digests via mail.
// Intended to be called from the daily scheduled job.
func (s *InventoryInstanceService) NotifyLowStockAlerts(ctx context.Context) {
	// Per-volunteer alerts.
	emailMap, err := s.userRepo.GetVolunteerEmailMap(ctx)
	if err != nil {
		logger.Error("NotifyLowStockAlerts: GetVolunteerEmailMap: %v", err)
	} else {
		volunteerLowStock := make(map[int64][]model.InventoryInstance)
		for volID := range emailMap {
			items, err := s.repo.LowStockForVolunteer(ctx, volID)
			if err != nil {
				logger.Error("NotifyLowStockAlerts: LowStockForVolunteer(%d): %v", volID, err)
				continue
			}
			if len(items) > 0 {
				volunteerLowStock[volID] = items
			}
		}
		subject := "Hatzalah — Stock bajo en tu mochila"
		for volID, items := range volunteerLowStock {
			email, ok := emailMap[volID]
			if !ok {
				continue
			}
			body := mailer.LowStockHTMLForVolunteer(items)
			if err := s.mailer.Send(email, subject, body); err != nil {
				logger.Error("NotifyLowStockAlerts: send to %s: %v", email, err)
			}
		}
	}

	// Per-HQ aggregate alerts.
	rows, err := s.repo.LowStockByHeadquarter(ctx)
	if err != nil {
		logger.Error("NotifyLowStockAlerts: LowStockByHeadquarter: %v", err)
		return
	}
	if len(rows) == 0 {
		return
	}
	byHQ := make(map[int64][]model.LowStockAggregate)
	hqNames := make(map[int64]string)
	for _, r := range rows {
		byHQ[r.HeadquarterFK] = append(byHQ[r.HeadquarterFK], r)
		hqNames[r.HeadquarterFK] = r.HeadquarterName
	}
	for hqID, hqRows := range byHQ {
		emails, err := s.userRepo.GetResponsibleEmailsByHeadquarterFK(ctx, hqID)
		if err != nil {
			logger.Error("NotifyLowStockAlerts: emails for hq %d: %v", hqID, err)
			continue
		}
		if len(emails) == 0 {
			continue
		}
		body := mailer.LowStockHTMLForLocation(hqRows, "Sede: "+hqNames[hqID])
		subject := "Hatzalah — Stock bajo: " + hqNames[hqID]
		for _, email := range emails {
			if err := s.mailer.Send(email, subject, body); err != nil {
				logger.Error("NotifyLowStockAlerts: send to %s: %v", email, err)
			}
		}
	}
}
