package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"
	"github.com/gin-gonic/gin"
)

type InventoryInstanceHandler struct {
	service *service.InventoryInstanceService
}

func NewInventoryInstanceHandler(service *service.InventoryInstanceService) *InventoryInstanceHandler {
	return &InventoryInstanceHandler{service: service}
}

func (h *InventoryInstanceHandler) List(c *gin.Context) {
	instances, err := h.service.ListInventoryInstances(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, instances)
}

func (h *InventoryInstanceHandler) Create(c *gin.Context) {
	var instance model.InventoryInstance
	if err := c.ShouldBindJSON(&instance); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateInventoryInstance(context.Background(), &instance); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, instance)
}

func (h *InventoryInstanceHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid inventory instance ID"})
		return
	}

	instance, err := h.service.GetInventoryInstanceByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Inventory instance not found"})
		return
	}

	c.JSON(http.StatusOK, instance)
}

