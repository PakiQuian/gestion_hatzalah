package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"
	"github.com/gin-gonic/gin"
)

type InstitutionHandler struct {
	service *service.InstitutionService
}

func NewInstitutionHandler(service *service.InstitutionService) *InstitutionHandler {
	return &InstitutionHandler{service: service}
}

func (h *InstitutionHandler) List(c *gin.Context) {
	institutions, err := h.service.ListInstitutions(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if institutions == nil {
		institutions = []model.Institution{}
	}
	c.JSON(http.StatusOK, institutions)
}

func (h *InstitutionHandler) ListPublic(c *gin.Context) {
	institutions, err := h.service.ListInstitutions(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	type publicInstitution struct {
		ID   int64  `json:"id"`
		Name string `json:"name"`
	}
	result := make([]publicInstitution, 0, len(institutions))
	for _, inst := range institutions {
		result = append(result, publicInstitution{ID: inst.ID, Name: inst.Name})
	}
	c.JSON(http.StatusOK, result)
}

func (h *InstitutionHandler) Create(c *gin.Context) {
	var institution model.Institution
	if err := c.ShouldBindJSON(&institution); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateInstitution(context.Background(), &institution); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, institution)
}

func (h *InstitutionHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid institution ID"})
		return
	}

	institution, err := h.service.GetInstitutionByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Institution not found"})
		return
	}

	c.JSON(http.StatusOK, institution)
}

func (h *InstitutionHandler) GetByName(c *gin.Context) {
	name := c.Param("name")
	if name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Institution name is required"})
		return
	}

	institution, err := h.service.GetInstitutionByName(context.Background(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Institution not found"})
		return
	}

	c.JSON(http.StatusOK, institution)
}

func (h *InstitutionHandler) GetByAddress(c *gin.Context) {
	address := c.Param("address")
	if address == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Address is required"})
		return
	}

	institutions, err := h.service.GetInstitutionsByAddress(context.Background(), address)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if institutions == nil {
		institutions = []model.Institution{}
	}
	c.JSON(http.StatusOK, institutions)
}

func (h *InstitutionHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid institution ID"})
		return
	}

	var institution model.Institution
	if err := c.ShouldBindJSON(&institution); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	institution.ID = id

	if err := h.service.UpdateInstitution(context.Background(), &institution); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, institution)
}

func (h *InstitutionHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid institution ID"})
		return
	}

	if err := h.service.DeleteInstitution(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
