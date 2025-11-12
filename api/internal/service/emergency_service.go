package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
	"time"
)

type EmergencyService struct {
	repo          *repository.EmergencyRepository
	vxeRepo       *repository.VolunteersXEmergencyRepository
	unitOfWork    repository.UnitOfWork
}

func NewEmergencyService(repo *repository.EmergencyRepository, vxeRepo *repository.VolunteersXEmergencyRepository, unitOfWork repository.UnitOfWork) *EmergencyService {
	return &EmergencyService{
		repo:       repo,
		vxeRepo:    vxeRepo,
		unitOfWork: unitOfWork,
	}
}

func (s *EmergencyService) ListEmergencies(ctx context.Context) ([]model.Emergency, error) {
	return s.repo.GetAll(ctx)
}

func (s *EmergencyService) CreateEmergency(ctx context.Context, emergency *model.Emergency) error {
	return s.repo.Create(ctx, emergency)
}

func (s *EmergencyService) CreateEmergencyWithVolunteers(ctx context.Context, emergency *model.Emergency, volunteerIDs []int64) error {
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
	return tx.Commit()
}

func (s *EmergencyService) GetVolunteersByEmergency(ctx context.Context, emergencyID int64) ([]model.VolunteersXEmergency, error) {
	return s.vxeRepo.GetByEmergencyFK(ctx, emergencyID)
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
	return s.repo.Update(ctx, emergency)
}

func (s *EmergencyService) DeleteEmergency(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
