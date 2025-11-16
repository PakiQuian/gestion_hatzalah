package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"
	"github.com/gin-gonic/gin"
)

type AppliedTreatmentHandler struct {
	service *service.AppliedTreatmentService
}

func NewAppliedTreatmentHandler(service *service.AppliedTreatmentService) *AppliedTreatmentHandler {
	return &AppliedTreatmentHandler{service: service}
}

func (h *AppliedTreatmentHandler) List(c *gin.Context) {
	treatments, err := h.service.ListAppliedTreatments(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if treatments == nil {
		treatments = []model.AppliedTreatment{}
	}
	c.JSON(http.StatusOK, treatments)
}

func (h *AppliedTreatmentHandler) Create(c *gin.Context) {
	var treatment model.AppliedTreatment
	if err := c.ShouldBindJSON(&treatment); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateAppliedTreatment(context.Background(), &treatment); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, treatment)
}

func (h *AppliedTreatmentHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid treatment ID"})
		return
	}

	treatment, err := h.service.GetAppliedTreatmentByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Treatment not found"})
		return
	}

	c.JSON(http.StatusOK, treatment)
}

func (h *AppliedTreatmentHandler) GetByReportFK(c *gin.Context) {
	reportFKStr := c.Param("reportFK")
	reportFK, err := strconv.ParseInt(reportFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report FK"})
		return
	}

	treatments, err := h.service.GetAppliedTreatmentsByReportFK(context.Background(), reportFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if treatments == nil {
		treatments = []model.AppliedTreatment{}
	}
	c.JSON(http.StatusOK, treatments)
}

func (h *AppliedTreatmentHandler) GetByTreatmentType(c *gin.Context) {
	treatmentType := c.Param("treatmentType")
	if treatmentType == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Treatment type is required"})
		return
	}

	treatments, err := h.service.GetAppliedTreatmentsByTreatmentType(context.Background(), treatmentType)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if treatments == nil {
		treatments = []model.AppliedTreatment{}
	}
	c.JSON(http.StatusOK, treatments)
}

func (h *AppliedTreatmentHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid treatment ID"})
		return
	}

	var treatment model.AppliedTreatment
	if err := c.ShouldBindJSON(&treatment); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	treatment.ID = id

	if err := h.service.UpdateAppliedTreatment(context.Background(), &treatment); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, treatment)
}

func (h *AppliedTreatmentHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid treatment ID"})
		return
	}

	if err := h.service.DeleteAppliedTreatment(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
