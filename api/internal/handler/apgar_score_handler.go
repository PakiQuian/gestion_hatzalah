package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"
	"github.com/gin-gonic/gin"
)

type ApgarScoreHandler struct {
	service *service.ApgarScoreService
}

func NewApgarScoreHandler(service *service.ApgarScoreService) *ApgarScoreHandler {
	return &ApgarScoreHandler{service: service}
}

func (h *ApgarScoreHandler) List(c *gin.Context) {
	apgarScores, err := h.service.ListApgarScores(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if apgarScores == nil {
		apgarScores = []model.ApgarScore{}
	}
	c.JSON(http.StatusOK, apgarScores)
}

func (h *ApgarScoreHandler) Create(c *gin.Context) {
	var apgarScore model.ApgarScore
	if err := c.ShouldBindJSON(&apgarScore); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateApgarScore(context.Background(), &apgarScore); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, apgarScore)
}

func (h *ApgarScoreHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid Apgar score ID"})
		return
	}

	apgarScore, err := h.service.GetApgarScoreByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Apgar score not found"})
		return
	}

	c.JSON(http.StatusOK, apgarScore)
}

func (h *ApgarScoreHandler) GetByReportFK(c *gin.Context) {
	reportFKStr := c.Param("reportFK")
	reportFK, err := strconv.ParseInt(reportFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report FK"})
		return
	}

	apgarScores, err := h.service.GetApgarScoresByReportFK(context.Background(), reportFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if apgarScores == nil {
		apgarScores = []model.ApgarScore{}
	}
	c.JSON(http.StatusOK, apgarScores)
}

func (h *ApgarScoreHandler) GetByReportFKAndMinute(c *gin.Context) {
	reportFKStr := c.Param("reportFK")
	reportFK, err := strconv.ParseInt(reportFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report FK"})
		return
	}

	scoreMinuteStr := c.Param("minute")
	scoreMinute, err := strconv.Atoi(scoreMinuteStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid score minute"})
		return
	}

	apgarScore, err := h.service.GetApgarScoreByReportFKAndMinute(context.Background(), reportFK, scoreMinute)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Apgar score not found"})
		return
	}

	c.JSON(http.StatusOK, apgarScore)
}

func (h *ApgarScoreHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid Apgar score ID"})
		return
	}

	var apgarScore model.ApgarScore
	if err := c.ShouldBindJSON(&apgarScore); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	apgarScore.ID = id

	if err := h.service.UpdateApgarScore(context.Background(), &apgarScore); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, apgarScore)
}

func (h *ApgarScoreHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid Apgar score ID"})
		return
	}

	if err := h.service.DeleteApgarScore(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
