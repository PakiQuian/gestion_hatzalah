package handler

import (
	"context"
	"net/http"
	"strconv"
	"time"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

type ConsumptionLogHandler struct {
	service *service.ConsumptionLogService
}

func NewConsumptionLogHandler(service *service.ConsumptionLogService) *ConsumptionLogHandler {
	return &ConsumptionLogHandler{service: service}
}

func (h *ConsumptionLogHandler) List(c *gin.Context) {
	startDate := c.Query("start_date")
	endDate := c.Query("end_date")
	instanceFKStr := c.Query("instance_fk")
	volunteerFKStr := c.Query("volunteer_fk")
	reportFKStr := c.Query("report_fk")

	if instanceFKStr != "" {
		instanceFK, err := strconv.ParseInt(instanceFKStr, 10, 64)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid instance_fk"})
			return
		}
		logs, err := h.service.GetConsumptionLogsByInstanceFK(context.Background(), instanceFK)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		if logs == nil {
			logs = []model.ConsumptionLog{}
		}
		c.JSON(http.StatusOK, logs)
		return
	}

	if volunteerFKStr != "" {
		volunteerFK, err := strconv.ParseInt(volunteerFKStr, 10, 64)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid volunteer_fk"})
			return
		}
		logs, err := h.service.GetConsumptionLogsByVolunteerFK(context.Background(), volunteerFK)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		if logs == nil {
			logs = []model.ConsumptionLog{}
		}
		c.JSON(http.StatusOK, logs)
		return
	}

	if reportFKStr != "" {
		reportFK, err := strconv.ParseInt(reportFKStr, 10, 64)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report_fk"})
			return
		}
		logs, err := h.service.GetConsumptionLogsByReportFK(context.Background(), reportFK)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		if logs == nil {
			logs = []model.ConsumptionLog{}
		}
		c.JSON(http.StatusOK, logs)
		return
	}

	if startDate != "" && endDate != "" {
		logs, err := h.service.GetConsumptionLogsByDateRange(context.Background(), startDate, endDate)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		if logs == nil {
			logs = []model.ConsumptionLog{}
		}
		c.JSON(http.StatusOK, logs)
		return
	}

	logs, err := h.service.ListConsumptionLogs(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if logs == nil {
		logs = []model.ConsumptionLog{}
	}
	c.JSON(http.StatusOK, logs)
}

// ListByReport GET /reports/:id/consumption-logs
func (h *ConsumptionLogHandler) ListByReport(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid report id"})
		return
	}
	logs, err := h.service.GetConsumptionLogsByReportFK(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if logs == nil {
		logs = []model.ConsumptionLog{}
	}
	c.JSON(http.StatusOK, logs)
}

func (h *ConsumptionLogHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid consumption log ID"})
		return
	}

	log, err := h.service.GetConsumptionLogByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Consumption log not found"})
		return
	}
	c.JSON(http.StatusOK, log)
}

type CreateConsumptionLogRequest struct {
	InstanceFK       int64  `json:"instanceFK" binding:"required"`
	VolunteerFK      int64  `json:"volunteerFK" binding:"required"`
	ReportFK         int64  `json:"reportFK" binding:"required"`
	ConsumptionDate  string `json:"consumptionDate" binding:"required"`
	QuantityConsumed *float64 `json:"quantityConsumed"`
}

func (h *ConsumptionLogHandler) Create(c *gin.Context) {
	var req CreateConsumptionLogRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	consumptionDate, err := time.Parse(time.RFC3339, req.ConsumptionDate)
	if err != nil {
		consumptionDate, err = time.Parse("2006-01-02", req.ConsumptionDate)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid consumptionDate format, use RFC3339 or YYYY-MM-DD"})
			return
		}
	}

	log := &model.ConsumptionLog{
		InstanceFK:       req.InstanceFK,
		VolunteerFK:      req.VolunteerFK,
		ReportFK:         req.ReportFK,
		ConsumptionDate:  consumptionDate,
		QuantityConsumed: req.QuantityConsumed,
	}

	if err := h.service.CreateConsumptionLog(context.Background(), log); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	created, err := h.service.GetConsumptionLogByID(context.Background(), log.ID)
	if err != nil {
		c.JSON(http.StatusCreated, log)
		return
	}
	c.JSON(http.StatusCreated, created)
}

func (h *ConsumptionLogHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid consumption log ID"})
		return
	}

	if err := h.service.DeleteConsumptionLog(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}
