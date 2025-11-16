package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"
	"github.com/gin-gonic/gin"
)

type HeadquartersHandler struct {
	service *service.HeadquartersService
}

func NewHeadquartersHandler(service *service.HeadquartersService) *HeadquartersHandler {
	return &HeadquartersHandler{service: service}
}

func (h *HeadquartersHandler) List(c *gin.Context) {
	headquarters, err := h.service.ListHeadquarters(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if headquarters == nil {
		headquarters = []model.Headquarters{}
	}
	c.JSON(http.StatusOK, headquarters)
}

func (h *HeadquartersHandler) Create(c *gin.Context) {
	var headquarters model.Headquarters
	if err := c.ShouldBindJSON(&headquarters); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateHeadquarters(context.Background(), &headquarters); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, headquarters)
}

func (h *HeadquartersHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid headquarters ID"})
		return
	}

	headquarters, err := h.service.GetHeadquartersByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Headquarters not found"})
		return
	}

	c.JSON(http.StatusOK, headquarters)
}

func (h *HeadquartersHandler) GetByName(c *gin.Context) {
	name := c.Param("name")
	if name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Headquarters name is required"})
		return
	}

	headquarters, err := h.service.GetHeadquartersByName(context.Background(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Headquarters not found"})
		return
	}

	c.JSON(http.StatusOK, headquarters)
}

func (h *HeadquartersHandler) GetByAddress(c *gin.Context) {
	address := c.Param("address")
	if address == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Address is required"})
		return
	}

	headquarters, err := h.service.GetHeadquartersByAddress(context.Background(), address)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if headquarters == nil {
		headquarters = []model.Headquarters{}
	}
	c.JSON(http.StatusOK, headquarters)
}

func (h *HeadquartersHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid headquarters ID"})
		return
	}

	var headquarters model.Headquarters
	if err := c.ShouldBindJSON(&headquarters); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	headquarters.ID = id

	if err := h.service.UpdateHeadquarters(context.Background(), &headquarters); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, headquarters)
}

func (h *HeadquartersHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid headquarters ID"})
		return
	}

	if err := h.service.DeleteHeadquarters(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
