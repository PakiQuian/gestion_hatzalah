package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"
	"github.com/gin-gonic/gin"
)

type VitalSignsHandler struct {
	service *service.VitalSignsService
}

func NewVitalSignsHandler(service *service.VitalSignsService) *VitalSignsHandler {
	return &VitalSignsHandler{service: service}
}

func (h *VitalSignsHandler) List(c *gin.Context) {
	vitalSigns, err := h.service.ListVitalSigns(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if vitalSigns == nil {
		vitalSigns = []model.VitalSign{}
	}
	c.JSON(http.StatusOK, vitalSigns)
}

func (h *VitalSignsHandler) Create(c *gin.Context) {
	var vitalSigns model.VitalSign
	if err := c.ShouldBindJSON(&vitalSigns); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateVitalSigns(context.Background(), &vitalSigns); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, vitalSigns)
}

func (h *VitalSignsHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid vital signs ID"})
		return
	}

	vitalSigns, err := h.service.GetVitalSignsByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Vital signs not found"})
		return
	}

	c.JSON(http.StatusOK, vitalSigns)
}

func (h *VitalSignsHandler) GetByReportFK(c *gin.Context) {
	reportFKStr := c.Param("reportFK")
	reportFK, err := strconv.ParseInt(reportFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report FK"})
		return
	}

	vitalSigns, err := h.service.GetVitalSignsByReportFK(context.Background(), reportFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if vitalSigns == nil {
		vitalSigns = []model.VitalSign{}
	}
	c.JSON(http.StatusOK, vitalSigns)
}

func (h *VitalSignsHandler) GetByReportFKAndTime(c *gin.Context) {
	reportFKStr := c.Param("reportFK")
	reportFK, err := strconv.ParseInt(reportFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report FK"})
		return
	}

	recordTime := c.Param("recordTime")
	if recordTime == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Record time is required"})
		return
	}

	vitalSigns, err := h.service.GetVitalSignsByReportFKAndTime(context.Background(), reportFK, recordTime)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Vital signs not found"})
		return
	}

	c.JSON(http.StatusOK, vitalSigns)
}

func (h *VitalSignsHandler) GetByAVPUScale(c *gin.Context) {
	avpuScale := c.Param("avpuScale")
	if avpuScale == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "AVPU scale is required"})
		return
	}

	vitalSigns, err := h.service.GetVitalSignsByAVPUScale(context.Background(), avpuScale)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if vitalSigns == nil {
		vitalSigns = []model.VitalSign{}
	}
	c.JSON(http.StatusOK, vitalSigns)
}

func (h *VitalSignsHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid vital signs ID"})
		return
	}

	var vitalSigns model.VitalSign
	if err := c.ShouldBindJSON(&vitalSigns); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	vitalSigns.ID = id

	if err := h.service.UpdateVitalSigns(context.Background(), &vitalSigns); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, vitalSigns)
}

func (h *VitalSignsHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid vital signs ID"})
		return
	}

	if err := h.service.DeleteVitalSigns(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
