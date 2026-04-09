package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/logger"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"
	"github.com/gin-gonic/gin"
)

type EventAttenderHandler struct {
	service *service.EventAttenderService
}

func NewEventAttenderHandler(service *service.EventAttenderService) *EventAttenderHandler {
	return &EventAttenderHandler{service: service}
}

func (h *EventAttenderHandler) List(c *gin.Context) {
	eventAttenders, err := h.service.ListEventAttenders(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if eventAttenders == nil {
		eventAttenders = []model.EventAttender{}
	}
	c.JSON(http.StatusOK, eventAttenders)
}

func (h *EventAttenderHandler) Create(c *gin.Context) {
	var eventAttender model.EventAttender
	if err := c.ShouldBindJSON(&eventAttender); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	logger.Info("CreateEventAttender: UserFK=%d, EventFK=%d", eventAttender.UserFK, eventAttender.EventFK)
	if err := h.service.CreateEventAttender(context.Background(), &eventAttender); err != nil {
		logger.Error("CreateEventAttender failed: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, eventAttender)
}

func (h *EventAttenderHandler) GetByUserFK(c *gin.Context) {
	userFKStr := c.Param("userFK")
	userFK, err := strconv.ParseInt(userFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user FK"})
		return
	}

	eventAttenders, err := h.service.GetEventAttendersByUserFK(context.Background(), userFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if eventAttenders == nil {
		eventAttenders = []model.EventAttender{}
	}
	c.JSON(http.StatusOK, eventAttenders)
}

func (h *EventAttenderHandler) GetByEventFK(c *gin.Context) {
	eventFKStr := c.Param("eventFK")
	eventFK, err := strconv.ParseInt(eventFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event FK"})
		return
	}

	eventAttenders, err := h.service.GetEventAttendersByEventFK(context.Background(), eventFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if eventAttenders == nil {
		eventAttenders = []model.EventAttender{}
	}
	c.JSON(http.StatusOK, eventAttenders)
}

func (h *EventAttenderHandler) GetByUserAndEvent(c *gin.Context) {
	userFKStr := c.Param("userFK")
	userFK, err := strconv.ParseInt(userFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user FK"})
		return
	}

	eventFKStr := c.Param("eventFK")
	eventFK, err := strconv.ParseInt(eventFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event FK"})
		return
	}

	eventAttender, err := h.service.GetEventAttenderByUserAndEvent(context.Background(), userFK, eventFK)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Event attender not found"})
		return
	}

	c.JSON(http.StatusOK, eventAttender)
}

func (h *EventAttenderHandler) Delete(c *gin.Context) {
	userFKStr := c.Param("userFK")
	userFK, err := strconv.ParseInt(userFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user FK"})
		return
	}

	eventFKStr := c.Param("eventFK")
	eventFK, err := strconv.ParseInt(eventFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event FK"})
		return
	}

	if err := h.service.DeleteEventAttender(context.Background(), userFK, eventFK); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
