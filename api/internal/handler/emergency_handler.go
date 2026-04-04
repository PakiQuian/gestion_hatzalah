package handler

import (
	"context"
	"errors"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

type EmergencyHandler struct {
	service *service.EmergencyService
}

func NewEmergencyHandler(service *service.EmergencyService) *EmergencyHandler {
	return &EmergencyHandler{service: service}
}

func (h *EmergencyHandler) List(c *gin.Context) {
	search := c.Query("search")
	emergencies, err := h.service.ListEmergencies(context.Background(), search)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if emergencies == nil {
		emergencies = []model.Emergency{}
	}
	c.JSON(http.StatusOK, emergencies)
}

func (h *EmergencyHandler) Create(c *gin.Context) {
	var emergency model.Emergency
	if err := c.ShouldBindJSON(&emergency); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateEmergency(context.Background(), &emergency); err != nil {
		if errors.Is(err, service.ErrInvalidTriageLevel) {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, emergency)
}

func (h *EmergencyHandler) CreateWithVolunteers(c *gin.Context) {
	var req struct {
		Emergency    model.Emergency `json:"emergency"`
		VolunteerIDs []int64         `json:"volunteerIds"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validar que no haya más de 10 voluntarios
	if len(req.VolunteerIDs) > 10 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Cannot assign more than 10 volunteers to an emergency"})
		return
	}

	if err := h.service.CreateEmergencyWithVolunteers(context.Background(), &req.Emergency, req.VolunteerIDs); err != nil {
		if errors.Is(err, service.ErrInvalidTriageLevel) {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, req.Emergency)
}

func (h *EmergencyHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid emergency ID"})
		return
	}

	emergency, err := h.service.GetEmergencyByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Emergency not found"})
		return
	}

	c.JSON(http.StatusOK, emergency)
}

func (h *EmergencyHandler) GetByReportFK(c *gin.Context) {
	reportFKStr := c.Param("reportFK")
	reportFK, err := strconv.ParseInt(reportFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report FK"})
		return
	}

	emergency, err := h.service.GetEmergencyByReportFK(context.Background(), reportFK)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Emergency not found"})
		return
	}

	c.JSON(http.StatusOK, emergency)
}

func (h *EmergencyHandler) GetByPatientDNI(c *gin.Context) {
	patientDNI := c.Param("dni")
	if patientDNI == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Patient DNI is required"})
		return
	}

	emergencies, err := h.service.GetEmergenciesByPatientDNI(context.Background(), patientDNI)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if emergencies == nil {
		emergencies = []model.Emergency{}
	}
	c.JSON(http.StatusOK, emergencies)
}

func (h *EmergencyHandler) GetByDateRange(c *gin.Context) {
	startDate := c.Query("start_date")
	endDate := c.Query("end_date")

	if startDate == "" || endDate == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "start_date and end_date are required"})
		return
	}

	emergencies, err := h.service.GetEmergenciesByDateRange(context.Background(), startDate, endDate)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if emergencies == nil {
		emergencies = []model.Emergency{}
	}
	c.JSON(http.StatusOK, emergencies)
}

func (h *EmergencyHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid emergency ID"})
		return
	}

	// Fetch existing emergency to preserve protected fields
	existingEmergency, err := h.service.GetEmergencyByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Emergency not found"})
		return
	}

	var emergency model.Emergency
	if err := c.ShouldBindJSON(&emergency); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Preserve protected fields that should only be changed by the system
	// active should only be changed when a report is fulfilled
	// reportFK should only be set when a report is created
	emergency.ID = id
	emergency.Active = existingEmergency.Active
	emergency.ReportFK = existingEmergency.ReportFK
	emergency.DateTime = existingEmergency.DateTime
	emergency.CreatedAt = existingEmergency.CreatedAt

	if emergency.TriageLevel < 1 || emergency.TriageLevel > 5 {
		emergency.TriageLevel = existingEmergency.TriageLevel
	}

	if err := h.service.UpdateEmergency(context.Background(), &emergency); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, emergency)
}

func (h *EmergencyHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid emergency ID"})
		return
	}

	if err := h.service.DeleteEmergency(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

func (h *EmergencyHandler) GetVolunteersByEmergency(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid emergency ID"})
		return
	}

	volunteers, err := h.service.GetVolunteersByEmergency(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	if volunteers == nil {
		volunteers = []model.VolunteersXEmergency{}
	}

	c.JSON(http.StatusOK, volunteers)
}
