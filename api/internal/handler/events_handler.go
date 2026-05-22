package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

type EventsHandler struct {
	service *service.EventsService
}

func NewEventsHandler(service *service.EventsService) *EventsHandler {
	return &EventsHandler{service: service}
}

func (h *EventsHandler) List(c *gin.Context) {
	nameQuery := c.Query("name")
	eventTypeQuery := c.Query("event_type")
	mandatoryQuery := c.Query("mandatory")

	var name *string
	var eventTypeID *string
	var mandatory *string

	if nameQuery != "" {
		name = &nameQuery
	}
	if eventTypeQuery != "" {
		eventTypeID = &eventTypeQuery
	}
	if mandatoryQuery != "" {
		mandatory = &mandatoryQuery
	}

	events, err := h.service.ListEvents(context.Background(), name, eventTypeID, mandatory)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if events == nil {
		events = []model.Event{}
	}
	c.JSON(http.StatusOK, events)
}

func (h *EventsHandler) Create(c *gin.Context) {
	var event model.Event
	if err := c.ShouldBindJSON(&event); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateEvent(context.Background(), &event); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, event)
}

func (h *EventsHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event ID"})
		return
	}

	event, err := h.service.GetEventByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
		return
	}

	c.JSON(http.StatusOK, event)
}

func (h *EventsHandler) GetByEventTypeFK(c *gin.Context) {
	eventTypeFKStr := c.Param("eventTypeFK")
	eventTypeFK, err := strconv.ParseInt(eventTypeFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event type FK"})
		return
	}

	events, err := h.service.GetEventsByEventTypeFK(context.Background(), eventTypeFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if events == nil {
		events = []model.Event{}
	}
	c.JSON(http.StatusOK, events)
}

func (h *EventsHandler) GetByLocation(c *gin.Context) {
	location := c.Param("location")
	if location == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Location is required"})
		return
	}

	events, err := h.service.GetEventsByLocation(context.Background(), location)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if events == nil {
		events = []model.Event{}
	}
	c.JSON(http.StatusOK, events)
}

func (h *EventsHandler) GetMandatoryEvents(c *gin.Context) {
	events, err := h.service.GetMandatoryEvents(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if events == nil {
		events = []model.Event{}
	}
	c.JSON(http.StatusOK, events)
}

func (h *EventsHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event ID"})
		return
	}

	var event model.Event
	if err := c.ShouldBindJSON(&event); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	event.ID = id

	if err := h.service.UpdateEvent(context.Background(), &event); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, event)
}

func (h *EventsHandler) GetMandatoryMissedAttendance(c *gin.Context) {
	result, err := h.service.GetMandatoryMissedAttendance(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, result)
}

func (h *EventsHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event ID"})
		return
	}

	if err := h.service.DeleteEvent(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
