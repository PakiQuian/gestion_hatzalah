package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"
	"github.com/gin-gonic/gin"
)

type GlasgowComaScaleHandler struct {
	service *service.GlasgowComaScaleService
}

func NewGlasgowComaScaleHandler(service *service.GlasgowComaScaleService) *GlasgowComaScaleHandler {
	return &GlasgowComaScaleHandler{service: service}
}

func (h *GlasgowComaScaleHandler) List(c *gin.Context) {
	scales, err := h.service.ListGlasgowComaScales(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if scales == nil {
		scales = []model.GlasgowComaScale{}
	}
	c.JSON(http.StatusOK, scales)
}

func (h *GlasgowComaScaleHandler) Create(c *gin.Context) {
	var scale model.GlasgowComaScale
	if err := c.ShouldBindJSON(&scale); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateGlasgowComaScale(context.Background(), &scale); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, scale)
}

func (h *GlasgowComaScaleHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid Glasgow Coma Scale ID"})
		return
	}

	scale, err := h.service.GetGlasgowComaScaleByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Glasgow Coma Scale not found"})
		return
	}

	c.JSON(http.StatusOK, scale)
}

func (h *GlasgowComaScaleHandler) GetByReportFK(c *gin.Context) {
	reportFKStr := c.Param("reportFK")
	reportFK, err := strconv.ParseInt(reportFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report FK"})
		return
	}

	scales, err := h.service.GetGlasgowComaScalesByReportFK(context.Background(), reportFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if scales == nil {
		scales = []model.GlasgowComaScale{}
	}
	c.JSON(http.StatusOK, scales)
}

func (h *GlasgowComaScaleHandler) GetByReportFKAndTime(c *gin.Context) {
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

	scale, err := h.service.GetGlasgowComaScaleByReportFKAndTime(context.Background(), reportFK, recordTime)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Glasgow Coma Scale not found"})
		return
	}

	c.JSON(http.StatusOK, scale)
}

func (h *GlasgowComaScaleHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid Glasgow Coma Scale ID"})
		return
	}

	var scale model.GlasgowComaScale
	if err := c.ShouldBindJSON(&scale); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	scale.ID = id

	if err := h.service.UpdateGlasgowComaScale(context.Background(), &scale); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, scale)
}

func (h *GlasgowComaScaleHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid Glasgow Coma Scale ID"})
		return
	}

	if err := h.service.DeleteGlasgowComaScale(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
