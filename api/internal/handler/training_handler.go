package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/auth"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

type TrainingHandler struct {
	service       *service.TrainingService
	volunteerRepo *repository.VolunteerRepository
}

func NewTrainingHandler(svc *service.TrainingService, volunteerRepo *repository.VolunteerRepository) *TrainingHandler {
	return &TrainingHandler{service: svc, volunteerRepo: volunteerRepo}
}

func (h *TrainingHandler) ListPhases(c *gin.Context) {
	phases, err := h.service.ListPhases(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, phases)
}

func (h *TrainingHandler) ListInTrainingVolunteers(c *gin.Context) {
	result, err := h.service.ListInTrainingVolunteers(context.Background(), h.volunteerRepo)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, result)
}

func (h *TrainingHandler) GetVolunteerProgress(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid volunteer ID"})
		return
	}

	progress, err := h.service.GetVolunteerProgress(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, progress)
}

type markPhaseRequest struct {
	PhaseID int16  `json:"phaseId" binding:"required"`
	Notes   string `json:"notes"`
}

func (h *TrainingHandler) MarkPhaseComplete(c *gin.Context) {
	volunteerID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid volunteer ID"})
		return
	}

	var req markPhaseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userIDVal, _ := c.Get(auth.UserIDKey)
	completedByID := userIDVal.(int64)

	progress, err := h.service.MarkPhaseComplete(context.Background(), volunteerID, req.PhaseID, completedByID, req.Notes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, progress)
}

func (h *TrainingHandler) UnmarkPhaseComplete(c *gin.Context) {
	volunteerID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid volunteer ID"})
		return
	}

	phaseID, err := strconv.ParseInt(c.Param("phaseId"), 10, 16)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid phase ID"})
		return
	}

	if err := h.service.UnmarkPhaseComplete(context.Background(), volunteerID, int16(phaseID)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}

type phaseRequest struct {
	Name        string `json:"name" binding:"required"`
	Description string `json:"description"`
	Required    bool   `json:"required"`
}

func (h *TrainingHandler) CreatePhase(c *gin.Context) {
	var req phaseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	phase, err := h.service.CreatePhase(context.Background(), req.Name, req.Description, req.Required)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, phase)
}

func (h *TrainingHandler) UpdatePhase(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 16)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid phase ID"})
		return
	}
	var req phaseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	phase, err := h.service.UpdatePhase(context.Background(), int16(id), req.Name, req.Description, req.Required)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, phase)
}

func (h *TrainingHandler) DeletePhase(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 16)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid phase ID"})
		return
	}
	if err := h.service.DeletePhase(context.Background(), int16(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}

type reorderRequest struct {
	Phases []struct {
		ID           int16 `json:"id"`
		DisplayOrder int16 `json:"displayOrder"`
	} `json:"phases" binding:"required"`
}

func (h *TrainingHandler) ReorderPhases(c *gin.Context) {
	var req reorderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	orders := make([]repository.PhaseOrder, len(req.Phases))
	for i, p := range req.Phases {
		orders[i] = repository.PhaseOrder{ID: p.ID, DisplayOrder: p.DisplayOrder}
	}
	if err := h.service.ReorderPhases(context.Background(), orders); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "ok"})
}

func (h *TrainingHandler) PromoteVolunteer(c *gin.Context) {
	volunteerID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid volunteer ID"})
		return
	}

	volunteer, err := h.volunteerRepo.GetByID(context.Background(), volunteerID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "volunteer not found"})
		return
	}

	if err := h.service.PromoteVolunteer(context.Background(), volunteerID, volunteer.UserFK); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "voluntario dado de alta exitosamente"})
}
