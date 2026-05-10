package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"

	"github.com/gin-gonic/gin"
)

type ConsumptionLogHandler struct {
	repo *repository.ConsumptionLogRepository
}

func NewConsumptionLogHandler(repo *repository.ConsumptionLogRepository) *ConsumptionLogHandler {
	return &ConsumptionLogHandler{repo: repo}
}

// ListByReport GET /reports/:id/consumption-logs
func (h *ConsumptionLogHandler) ListByReport(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid report id"})
		return
	}
	logs, err := h.repo.GetByReportFK(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if logs == nil {
		logs = []model.ConsumptionLog{}
	}
	c.JSON(http.StatusOK, logs)
}
