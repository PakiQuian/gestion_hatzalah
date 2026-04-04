package service

import (
	"context"
	"errors"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/websocket"
	"time"
)

var ErrInvalidTriageLevel = errors.New("triageLevel must be an integer from 1 to 5")

func validateTriageLevel(n int) error {
	if n < 1 || n > 5 {
		return ErrInvalidTriageLevel
	}
	return nil
}

type EmergencyService struct {
	repo       *repository.EmergencyRepository
	vxeService *VolunteersXEmergencyService
	unitOfWork repository.UnitOfWork
	hub        *websocket.Hub
}

func NewEmergencyService(repo *repository.EmergencyRepository, vxeService *VolunteersXEmergencyService, unitOfWork repository.UnitOfWork) *EmergencyService {
	return &EmergencyService{
		repo:       repo,
		vxeService: vxeService,
		unitOfWork: unitOfWork,
	}
}

func (s *EmergencyService) SetHub(hub *websocket.Hub) {
	s.hub = hub
}

func (s *EmergencyService) BroadcastActiveEmergenciesUpdated(ctx context.Context) {
	if s.hub == nil {
		return
	}
	// Send user-specific emergency lists to each client
	s.hub.BroadcastToEach("active_emergencies_updated", func(userID int64) interface{} {
		emergencies, err := s.GetActiveEmergenciesByUserID(ctx, userID)
		if err != nil {
			return []model.Emergency{}
		}
		return emergencies
	})
}

func (s *EmergencyService) ListEmergencies(ctx context.Context, search string) ([]model.Emergency, error) {
	return s.repo.GetAll(ctx, search)
}

func (s *EmergencyService) CreateEmergency(ctx context.Context, emergency *model.Emergency) error {
	if err := validateTriageLevel(emergency.TriageLevel); err != nil {
		return err
	}
	err := s.repo.Create(ctx, emergency)
	if err == nil {
		s.BroadcastActiveEmergenciesUpdated(ctx)
	}
	return err
}

func (s *EmergencyService) CreateEmergencyWithVolunteers(ctx context.Context, emergency *model.Emergency, volunteerIDs []int64) error {
	if err := validateTriageLevel(emergency.TriageLevel); err != nil {
		return err
	}
	// Validar que no haya más de 10 voluntarios
	if len(volunteerIDs) > 10 {
		return repository.ErrTooManyVolunteers
	}

	// Comenzar transacción
	tx, err := s.unitOfWork.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// Obtener repositorios de la transacción
	emergencyRepo := tx.Emergencies()
	vxeRepo := tx.VolunteersXEmergencies()

	// Crear la emergencia
	if err := emergencyRepo.Create(ctx, emergency); err != nil {
		return err
	}

	// Crear las asociaciones con voluntarios
	for _, volunteerID := range volunteerIDs {
		vxe := &model.VolunteersXEmergency{
			VolunteerFK: volunteerID,
			EmergencyFK: emergency.ID,
			CreatedAt:   time.Now(),
		}
		if err := vxeRepo.Create(ctx, vxe); err != nil {
			return err
		}
	}

	// Commit de la transacción
	err = tx.Commit()
	if err == nil {
		s.BroadcastActiveEmergenciesUpdated(ctx)
	}
	return err
}

func (s *EmergencyService) GetVolunteersByEmergency(ctx context.Context, emergencyID int64) ([]model.VolunteersXEmergency, error) {
	return s.vxeService.GetVolunteersXEmergencyByEmergencyFK(ctx, emergencyID)
}

func (s *EmergencyService) GetEmergencyByID(ctx context.Context, id int64) (*model.Emergency, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *EmergencyService) GetEmergencyByReportFK(ctx context.Context, reportFK int64) (*model.Emergency, error) {
	return s.repo.GetByReportFK(ctx, reportFK)
}

func (s *EmergencyService) GetEmergenciesByPatientDNI(ctx context.Context, patientDNI string) ([]model.Emergency, error) {
	return s.repo.GetByPatientDNI(ctx, patientDNI)
}

func (s *EmergencyService) GetEmergenciesByDateRange(ctx context.Context, startDate, endDate string) ([]model.Emergency, error) {
	return s.repo.GetByDateRange(ctx, startDate, endDate)
}

func (s *EmergencyService) UpdateEmergency(ctx context.Context, emergency *model.Emergency) error {
	if err := validateTriageLevel(emergency.TriageLevel); err != nil {
		return err
	}
	err := s.repo.Update(ctx, emergency)
	if err == nil {
		s.BroadcastActiveEmergenciesUpdated(ctx)
	}
	return err
}

func (s *EmergencyService) DeleteEmergency(ctx context.Context, id int64) error {
	err := s.repo.Delete(ctx, id)
	if err == nil {
		s.BroadcastActiveEmergenciesUpdated(ctx)
	}
	return err
}

func (s *EmergencyService) GetActiveEmergencies(ctx context.Context) ([]model.Emergency, error) {
	return s.repo.GetActive(ctx)
}

func (s *EmergencyService) GetActiveEmergenciesByUserID(ctx context.Context, userID int64) ([]model.Emergency, error) {
	return s.repo.GetActiveByUserID(ctx, userID)
}
