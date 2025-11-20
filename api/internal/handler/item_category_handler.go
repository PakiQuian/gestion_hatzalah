package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

type ItemCategoryHandler struct {
	service *service.ItemCategoryService
}

func NewItemCategoryHandler(service *service.ItemCategoryService) *ItemCategoryHandler {
	return &ItemCategoryHandler{service: service}
}

func (h *ItemCategoryHandler) List(c *gin.Context) {
	search := c.Query("search")
	itemCategories, err := h.service.ListItemCategories(context.Background(), search)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if itemCategories == nil {
		itemCategories = []model.ItemCategory{}
	}
	c.JSON(http.StatusOK, itemCategories)
}

func (h *ItemCategoryHandler) Create(c *gin.Context) {
	var itemCategory model.ItemCategory
	if err := c.ShouldBindJSON(&itemCategory); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateItemCategory(context.Background(), &itemCategory); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, itemCategory)
}

func (h *ItemCategoryHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid item category ID"})
		return
	}

	itemCategory, err := h.service.GetItemCategoryByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Item category not found"})
		return
	}

	c.JSON(http.StatusOK, itemCategory)
}

func (h *ItemCategoryHandler) GetByName(c *gin.Context) {
	name := c.Param("name")
	if name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Item category name is required"})
		return
	}

	itemCategory, err := h.service.GetItemCategoryByName(context.Background(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Item category not found"})
		return
	}

	c.JSON(http.StatusOK, itemCategory)
}

func (h *ItemCategoryHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid item category ID"})
		return
	}

	var itemCategory model.ItemCategory
	if err := c.ShouldBindJSON(&itemCategory); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	itemCategory.ID = id

	if err := h.service.UpdateItemCategory(context.Background(), &itemCategory); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, itemCategory)
}

func (h *ItemCategoryHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid item category ID"})
		return
	}

	if err := h.service.DeleteItemCategory(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
