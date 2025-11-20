package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

type VolunteersXEmergencyHandler struct {
	service          *service.VolunteersXEmergencyService
	emergencyService *service.EmergencyService
}

func NewVolunteersXEmergencyHandler(service *service.VolunteersXEmergencyService, emergencyService *service.EmergencyService) *VolunteersXEmergencyHandler {
	return &VolunteersXEmergencyHandler{
		service:          service,
		emergencyService: emergencyService,
	}
}

func (h *VolunteersXEmergencyHandler) List(c *gin.Context) {
	volunteersXEmergency, err := h.service.ListVolunteersXEmergency(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if volunteersXEmergency == nil {
		volunteersXEmergency = []model.VolunteersXEmergency{}
	}
	c.JSON(http.StatusOK, volunteersXEmergency)
}

func (h *VolunteersXEmergencyHandler) Create(c *gin.Context) {
	var volunteersXEmergency model.VolunteersXEmergency
	if err := c.ShouldBindJSON(&volunteersXEmergency); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateVolunteersXEmergency(context.Background(), &volunteersXEmergency); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Broadcast active emergencies update after adding volunteer
	h.emergencyService.BroadcastActiveEmergenciesUpdated(context.Background())

	c.JSON(http.StatusCreated, volunteersXEmergency)
}

func (h *VolunteersXEmergencyHandler) GetByVolunteerFK(c *gin.Context) {
	volunteerFKStr := c.Param("volunteerFK")
	volunteerFK, err := strconv.ParseInt(volunteerFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid volunteer FK"})
		return
	}

	volunteersXEmergency, err := h.service.GetVolunteersXEmergencyByVolunteerFK(context.Background(), volunteerFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if volunteersXEmergency == nil {
		volunteersXEmergency = []model.VolunteersXEmergency{}
	}
	c.JSON(http.StatusOK, volunteersXEmergency)
}

func (h *VolunteersXEmergencyHandler) GetByEmergencyFK(c *gin.Context) {
	emergencyFKStr := c.Param("emergencyFK")
	emergencyFK, err := strconv.ParseInt(emergencyFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid emergency FK"})
		return
	}

	volunteersXEmergency, err := h.service.GetVolunteersXEmergencyByEmergencyFK(context.Background(), emergencyFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	if volunteersXEmergency == nil {
		volunteersXEmergency = []model.VolunteersXEmergency{}
	}

	c.JSON(http.StatusOK, volunteersXEmergency)
}

func (h *VolunteersXEmergencyHandler) GetByVolunteerAndEmergency(c *gin.Context) {
	volunteerFKStr := c.Param("volunteerFK")
	volunteerFK, err := strconv.ParseInt(volunteerFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid volunteer FK"})
		return
	}

	emergencyFKStr := c.Param("emergencyFK")
	emergencyFK, err := strconv.ParseInt(emergencyFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid emergency FK"})
		return
	}

	volunteersXEmergency, err := h.service.GetVolunteersXEmergencyByVolunteerAndEmergency(context.Background(), volunteerFK, emergencyFK)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Volunteer-Emergency relationship not found"})
		return
	}

	c.JSON(http.StatusOK, volunteersXEmergency)
}

func (h *VolunteersXEmergencyHandler) Delete(c *gin.Context) {
	volunteerFKStr := c.Param("volunteerFK")
	volunteerFK, err := strconv.ParseInt(volunteerFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid volunteer FK"})
		return
	}

	emergencyFKStr := c.Param("emergencyFK")
	emergencyFK, err := strconv.ParseInt(emergencyFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid emergency FK"})
		return
	}

	if err := h.service.DeleteVolunteersXEmergency(context.Background(), volunteerFK, emergencyFK); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Broadcast active emergencies update after removing volunteer
	h.emergencyService.BroadcastActiveEmergenciesUpdated(context.Background())

	c.JSON(http.StatusNoContent, nil)
}
