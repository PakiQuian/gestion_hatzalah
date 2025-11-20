package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"
	"github.com/gin-gonic/gin"
)

type EventTypeHandler struct {
	service *service.EventTypeService
}

func NewEventTypeHandler(service *service.EventTypeService) *EventTypeHandler {
	return &EventTypeHandler{service: service}
}

func (h *EventTypeHandler) List(c *gin.Context) {
	eventTypes, err := h.service.ListEventTypes(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if eventTypes == nil {
		eventTypes = []model.EventType{}
	}
	c.JSON(http.StatusOK, eventTypes)
}

func (h *EventTypeHandler) Create(c *gin.Context) {
	var eventType model.EventType
	if err := c.ShouldBindJSON(&eventType); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateEventType(context.Background(), &eventType); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, eventType)
}

func (h *EventTypeHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event type ID"})
		return
	}

	eventType, err := h.service.GetEventTypeByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Event type not found"})
		return
	}

	c.JSON(http.StatusOK, eventType)
}

func (h *EventTypeHandler) GetByName(c *gin.Context) {
	name := c.Param("name")
	if name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Event type name is required"})
		return
	}

	eventType, err := h.service.GetEventTypeByName(context.Background(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Event type not found"})
		return
	}

	c.JSON(http.StatusOK, eventType)
}

func (h *EventTypeHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event type ID"})
		return
	}

	var eventType model.EventType
	if err := c.ShouldBindJSON(&eventType); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	eventType.ID = id

	if err := h.service.UpdateEventType(context.Background(), &eventType); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, eventType)
}

func (h *EventTypeHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event type ID"})
		return
	}

	if err := h.service.DeleteEventType(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
