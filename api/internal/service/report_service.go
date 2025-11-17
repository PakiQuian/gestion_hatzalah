package service

import (
	"context"
	"fmt"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/websocket"
)

type ReportService struct {
	repo             *repository.ReportRepository
	emergencyService *EmergencyService
	uow              repository.UnitOfWork
	hub              *websocket.Hub
}

func NewReportService(repo *repository.ReportRepository, emergencyService *EmergencyService, uow repository.UnitOfWork) *ReportService {
	return &ReportService{
		repo:             repo,
		emergencyService: emergencyService,
		uow:              uow,
	}
}

func (s *ReportService) SetHub(hub *websocket.Hub) {
	s.hub = hub
}

func (s *ReportService) ListReports(ctx context.Context, startDate string, endDate string) ([]model.Report, error) {
	return s.repo.GetAll(ctx, startDate, endDate)
}

func (s *ReportService) CreateReport(ctx context.Context, report *model.Report) error {
	// Create the report first
	if err := s.repo.Create(ctx, report); err != nil {
		return err
	}

	// After report is created, check if there's an associated emergency and deactivate it
	// The emergency will be linked via report_fk after this
	// We need to find emergencies that should be linked to this report
	// This will be done by the emergency handler when it updates the emergency with the report_fk

	return nil
}

// CreateReportWithEmergency creates a report and deactivates the emergency in a transaction
func (s *ReportService) CreateReportWithEmergency(ctx context.Context, report *model.Report, emergencyID int64) error {
	// Begin transaction using UnitOfWork
	tx, err := s.uow.Begin()
	if err != nil {
		return fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback() // Rollback if not committed

	// Check if a report already exists for this emergency
	exists, err := tx.Reports().ExistsByEmergencyFK(ctx, emergencyID)
	if err != nil {
		return fmt.Errorf("failed to check existing report: %w", err)
	}
	if exists {
		return fmt.Errorf("a report already exists for emergency ID %d", emergencyID)
	}

	// Get the emergency using the transactional repository
	emergency, err := tx.Emergencies().GetByID(ctx, emergencyID)
	if err != nil {
		return fmt.Errorf("failed to get emergency: %w", err)
	}

	// Set the emergency FK in the report
	report.EmergencyFK = emergencyID

	// Create the report using the transactional repository
	if err := tx.Reports().Create(ctx, report); err != nil {
		return fmt.Errorf("failed to create report: %w", err)
	}

	// Insert all nested arrays using the report ID
	// 1. Insert vital signs
	for i := range report.VitalSigns {
		report.VitalSigns[i].ReportFK = report.ID
		if err := tx.VitalSigns().Create(ctx, &report.VitalSigns[i]); err != nil {
			return fmt.Errorf("failed to create vital sign: %w", err)
		}
	}

	// 2. Insert injuries
	for i := range report.Injuries {
		report.Injuries[i].ReportFK = report.ID
		if err := tx.Injuries().Create(ctx, &report.Injuries[i]); err != nil {
			return fmt.Errorf("failed to create injury: %w", err)
		}
	}

	// 3. Insert applied treatments
	for i := range report.AppliedTreatments {
		report.AppliedTreatments[i].ReportFK = report.ID
		if err := tx.AppliedTreatments().Create(ctx, &report.AppliedTreatments[i]); err != nil {
			return fmt.Errorf("failed to create applied treatment: %w", err)
		}
	}

	// 4. Insert Glasgow Coma Scales
	for i := range report.GlasgowComaScales {
		report.GlasgowComaScales[i].ReportFK = report.ID
		if err := tx.GlasgowComaScales().Create(ctx, &report.GlasgowComaScales[i]); err != nil {
			return fmt.Errorf("failed to create glasgow coma scale: %w", err)
		}
	}

	// 5. Insert Apgar Scores
	for i := range report.ApgarScores {
		report.ApgarScores[i].ReportFK = report.ID
		if err := tx.ApgarScores().Create(ctx, &report.ApgarScores[i]); err != nil {
			return fmt.Errorf("failed to create apgar score: %w", err)
		}
	}

	// Update emergency to inactive and link it to the report
	emergency.Active = false
	emergency.ReportFK = &report.ID

	// Update the emergency using the transactional repository
	if err := tx.Emergencies().Update(ctx, emergency); err != nil {
		return fmt.Errorf("failed to update emergency with report_fk=%d: %w", report.ID, err)
	}

	// Commit transaction
	if err := tx.Commit(); err != nil {
		return fmt.Errorf("failed to commit transaction: %w", err)
	}

	// Broadcast emergency_completed event via WebSocket
	if s.hub != nil {
		s.hub.Broadcast("emergency_completed", map[string]interface{}{
			"emergency_id": emergencyID,
		})
	}

	return nil
}

// DeactivateEmergencyForReport deactivates an emergency after a report is created
func (s *ReportService) DeactivateEmergencyForReport(ctx context.Context, emergencyID int64, reportID int64) error {
	// Get the emergency via the emergency service
	emergency, err := s.emergencyService.GetEmergencyByID(ctx, emergencyID)
	if err != nil {
		return err
	}

	// Update emergency to inactive and link it to the report
	emergency.Active = false
	emergency.ReportFK = &reportID

	// Update the emergency via the emergency service
	return s.emergencyService.UpdateEmergency(ctx, emergency)
}

func (s *ReportService) GetReportByID(ctx context.Context, id int64) (*model.Report, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *ReportService) GetReportByReportNumber(ctx context.Context, reportNumber string) (*model.Report, error) {
	return s.repo.GetByReportNumber(ctx, reportNumber)
}

func (s *ReportService) GetReportByEmergencyID(ctx context.Context, emergencyID int64) (*model.Report, error) {
	return s.repo.GetByEmergencyID(ctx, emergencyID)
}

func (s *ReportService) UpdateReport(ctx context.Context, report *model.Report) error {
	return s.repo.Update(ctx, report)
}

func (s *ReportService) DeleteReport(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}

func (s *ReportService) ListReportsByUserID(ctx context.Context, userID int64, startDate string, endDate string) ([]model.Report, error) {
	return s.repo.GetByUserID(ctx, userID, startDate, endDate)
}
