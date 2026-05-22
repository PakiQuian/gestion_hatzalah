package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

type ResponsibleInstitutionHandler struct {
	service *service.ResponsibleInstitutionService
}

func NewResponsibleInstitutionHandler(service *service.ResponsibleInstitutionService) *ResponsibleInstitutionHandler {
	return &ResponsibleInstitutionHandler{service: service}
}

func (h *ResponsibleInstitutionHandler) GetByInstitution(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid institution ID"})
		return
	}

	items, err := h.service.GetByInstitutionFK(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, items)
}

func (h *ResponsibleInstitutionHandler) Create(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid institution ID"})
		return
	}

	var body struct {
		UserFK int64 `json:"userFK"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	item := &model.ResponsibleInstitution{
		UserFK:        body.UserFK,
		InstitutionFK: id,
	}

	if err := h.service.Create(context.Background(), item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, item)
}

func (h *ResponsibleInstitutionHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid institution ID"})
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
