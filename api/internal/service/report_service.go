package service

import (
	"context"
	"fmt"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type ReportService struct {
	repo             *repository.ReportRepository
	emergencyService *EmergencyService
	uow              repository.UnitOfWork
}

func NewReportService(repo *repository.ReportRepository, emergencyService *EmergencyService, uow repository.UnitOfWork) *ReportService {
	return &ReportService{
		repo:             repo,
		emergencyService: emergencyService,
		uow:              uow,
	}
}

func (s *ReportService) ListReports(ctx context.Context) ([]model.Report, error) {
	return s.repo.GetAll(ctx)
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

	// Update emergency to inactive and link it to the report
	emergency.Active = false
	emergency.ReportFK = &report.ID

	// Update the emergency using the transactional repository
	if err := tx.Emergencies().Update(ctx, emergency); err != nil {
		return fmt.Errorf("failed to update emergency: %w", err)
	}

	// Commit transaction
	if err := tx.Commit(); err != nil {
		return fmt.Errorf("failed to commit transaction: %w", err)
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
