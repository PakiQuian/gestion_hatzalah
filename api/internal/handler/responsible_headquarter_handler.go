package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

type ResponsibleHeadquarterHandler struct {
	service *service.ResponsibleHeadquarterService
}

func NewResponsibleHeadquarterHandler(service *service.ResponsibleHeadquarterService) *ResponsibleHeadquarterHandler {
	return &ResponsibleHeadquarterHandler{service: service}
}

func (h *ResponsibleHeadquarterHandler) GetByHeadquarter(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid headquarter ID"})
		return
	}

	items, err := h.service.GetByHeadquarterFK(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, items)
}

func (h *ResponsibleHeadquarterHandler) Create(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid headquarter ID"})
		return
	}

	var body struct {
		UserFK int64 `json:"userFK"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	item := &model.ResponsibleHeadquarter{
		UserFK:        body.UserFK,
		HeadquarterFK: id,
	}

	if err := h.service.Create(context.Background(), item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, item)
}

func (h *ResponsibleHeadquarterHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid headquarter ID"})
		return
	}

	userFKStr := c.Param("userFK")
	userFK, err := strconv.ParseInt(userFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	if err := h.service.Delete(context.Background(), userFK, id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
