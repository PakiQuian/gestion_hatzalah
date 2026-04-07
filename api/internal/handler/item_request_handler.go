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

type ItemRequestHandler struct {
	service *service.ItemRequestService
}

func NewItemRequestHandler(service *service.ItemRequestService) *ItemRequestHandler {
	return &ItemRequestHandler{service: service}
}

func (h *ItemRequestHandler) List(c *gin.Context) {
	requests, err := h.service.ListItemRequests(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if requests == nil {
		requests = []model.ItemRequest{}
	}
	c.JSON(http.StatusOK, requests)
}

func (h *ItemRequestHandler) Create(c *gin.Context) {
	var request model.ItemRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	request.RequestDate = time.Now()
	request.IsReady = false

	if err := h.service.CreateItemRequest(context.Background(), &request); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, request)
}

func (h *ItemRequestHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid item request ID"})
		return
	}

	request, err := h.service.GetItemRequestByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Item request not found"})
		return
	}

	c.JSON(http.StatusOK, request)
}

func (h *ItemRequestHandler) GetPending(c *gin.Context) {
	requests, err := h.service.GetPendingItemRequests(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if requests == nil {
		requests = []model.ItemRequest{}
	}
	c.JSON(http.StatusOK, requests)
}

func (h *ItemRequestHandler) GetByVolunteerFK(c *gin.Context) {
	volunteerFKStr := c.Param("volunteerFK")
	volunteerFK, err := strconv.ParseInt(volunteerFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid volunteer FK"})
		return
	}

	requests, err := h.service.GetItemRequestsByRequesterVolunteerFK(context.Background(), volunteerFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if requests == nil {
		requests = []model.ItemRequest{}
	}
	c.JSON(http.StatusOK, requests)
}

func (h *ItemRequestHandler) MarkAsReady(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid item request ID"})
		return
	}

	if err := h.service.MarkAsReady(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Item request marked as ready"})
}

func (h *ItemRequestHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid item request ID"})
		return
	}

	if err := h.service.DeleteItemRequest(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
