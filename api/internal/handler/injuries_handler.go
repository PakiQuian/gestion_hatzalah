package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"
	"github.com/gin-gonic/gin"
)

type InjuriesHandler struct {
	service *service.InjuriesService
}

func NewInjuriesHandler(service *service.InjuriesService) *InjuriesHandler {
	return &InjuriesHandler{service: service}
}

func (h *InjuriesHandler) List(c *gin.Context) {
	injuries, err := h.service.ListInjuries(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if injuries == nil {
		injuries = []model.Injuries{}
	}
	c.JSON(http.StatusOK, injuries)
}

func (h *InjuriesHandler) Create(c *gin.Context) {
	var injuries model.Injuries
	if err := c.ShouldBindJSON(&injuries); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateInjuries(context.Background(), &injuries); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, injuries)
}

func (h *InjuriesHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid injuries ID"})
		return
	}

	injuries, err := h.service.GetInjuriesByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Injuries not found"})
		return
	}

	c.JSON(http.StatusOK, injuries)
}

func (h *InjuriesHandler) GetByReportFK(c *gin.Context) {
	reportFKStr := c.Param("reportFK")
	reportFK, err := strconv.ParseInt(reportFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report FK"})
		return
	}

	injuries, err := h.service.GetInjuriesByReportFK(context.Background(), reportFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if injuries == nil {
		injuries = []model.Injuries{}
	}
	c.JSON(http.StatusOK, injuries)
}

func (h *InjuriesHandler) GetByInjuryType(c *gin.Context) {
	injuryType := c.Param("injuryType")
	if injuryType == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Injury type is required"})
		return
	}

	injuries, err := h.service.GetInjuriesByInjuryType(context.Background(), injuryType)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if injuries == nil {
		injuries = []model.Injuries{}
	}
	c.JSON(http.StatusOK, injuries)
}

func (h *InjuriesHandler) GetByLocation(c *gin.Context) {
	location := c.Param("location")
	if location == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Location is required"})
		return
	}

	injuries, err := h.service.GetInjuriesByLocation(context.Background(), location)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if injuries == nil {
		injuries = []model.Injuries{}
	}
	c.JSON(http.StatusOK, injuries)
}

func (h *InjuriesHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid injuries ID"})
		return
	}

	var injuries model.Injuries
	if err := c.ShouldBindJSON(&injuries); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	injuries.ID = id

	if err := h.service.UpdateInjuries(context.Background(), &injuries); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, injuries)
}

func (h *InjuriesHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid injuries ID"})
		return
	}

	if err := h.service.DeleteInjuries(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
