package handler

import (
	"context"
	"errors"
	"net/http"
	"strconv"
	"strings"

	"gestion-hatzalah/internal/auth"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
	"github.com/go-sql-driver/mysql"
)

type InventoryInstanceHandler struct {
	service       *service.InventoryInstanceService
	volunteerRepo *repository.VolunteerRepository
}

func NewInventoryInstanceHandler(service *service.InventoryInstanceService, volunteerRepo *repository.VolunteerRepository) *InventoryInstanceHandler {
	return &InventoryInstanceHandler{service: service, volunteerRepo: volunteerRepo}
}

func inventoryInstanceError(err error) string {
	var mysqlErr *mysql.MySQLError
	if errors.As(err, &mysqlErr) && mysqlErr.Number == 1062 {
		if strings.Contains(mysqlErr.Message, "serial_number") {
			return "Ya existe una instancia con ese número de serie."
		}
		if strings.Contains(mysqlErr.Message, "lot_number") {
			return "Ya existe una instancia con ese número de lote."
		}
		return "Ya existe una instancia con esos datos."
	}
	return err.Error()
}

func (h *InventoryInstanceHandler) List(c *gin.Context) {
	search := c.Query("search")
	status := c.Query("status")

	var headquarterFK, institutionFK, volunteerFK *int64
	if v := c.Query("headquarter_fk"); v != "" {
		if id, err := strconv.ParseInt(v, 10, 64); err == nil {
			headquarterFK = &id
		}
	}
	if v := c.Query("institution_fk"); v != "" {
		if id, err := strconv.ParseInt(v, 10, 64); err == nil {
			institutionFK = &id
		}
	}
	if v := c.Query("volunteer_fk"); v != "" {
		if id, err := strconv.ParseInt(v, 10, 64); err == nil {
			volunteerFK = &id
		}
	}

	instances, err := h.service.ListInventoryInstances(context.Background(), search, status, headquarterFK, institutionFK, volunteerFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if instances == nil {
		instances = []model.InventoryInstance{}
	}
	c.JSON(http.StatusOK, instances)
}

func (h *InventoryInstanceHandler) ListMy(c *gin.Context) {
	userIDVal, _ := c.Get("user_id")
	userID, _ := userIDVal.(int64)

	search := c.Query("search")
	status := c.Query("status")
	locationType := c.Query("location_type")
	locationIDStr := c.Query("location_id")

	var headquarterFK, institutionFK, volunteerFK *int64
	if locationIDStr != "" {
		if id, err := strconv.ParseInt(locationIDStr, 10, 64); err == nil {
			switch locationType {
			case "sede":
				headquarterFK = &id
			case "institucion":
				institutionFK = &id
			case "voluntario":
				volunteerFK = &id
			}
		}
	}

	instances, err := h.service.GetInventoryForUser(context.Background(), userID, search, status, headquarterFK, institutionFK, volunteerFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if instances == nil {
		instances = []model.InventoryInstance{}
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
		c.JSON(http.StatusInternalServerError, gin.H{"error": inventoryInstanceError(err)})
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

func (h *InventoryInstanceHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid inventory instance ID"})
		return
	}

	// Fetch existing instance to preserve protected fields
	existingInstance, err := h.service.GetInventoryInstanceByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Inventory instance not found"})
		return
	}

	var instance model.InventoryInstance
	if err := c.ShouldBindJSON(&instance); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Preserve protected fields
	instance.ID = id
	instance.CreatedAt = existingInstance.CreatedAt

	if err := h.service.UpdateInventoryInstance(context.Background(), &instance); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": inventoryInstanceError(err)})
		return
	}

	// Fetch updated instance with relations
	updatedInstance, err := h.service.GetInventoryInstanceByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch updated instance"})
		return
	}

	c.JSON(http.StatusOK, updatedInstance)
}

func (h *InventoryInstanceHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid inventory instance ID"})
		return
	}

	if err := h.service.DeleteInventoryInstance(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

func (h *InventoryInstanceHandler) GetExpiringSoon(c *gin.Context) {
	days, err := strconv.Atoi(c.DefaultQuery("days", strconv.Itoa(service.ExpiryAlertDays)))
	if err != nil {
		days = service.ExpiryAlertDays
	}
	instances, err := h.service.GetExpiringSoon(context.Background(), days)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if instances == nil {
		instances = []model.InventoryInstance{}
	}
	c.JSON(http.StatusOK, instances)
}

// LowStockResponse is the unified response for /inventory-instances/low-stock.
// Volunteers see only their backpack rows; inventory_admin sees per-(item,HQ) aggregates.
type LowStockResponse struct {
	BackpackInstances []model.InventoryInstance `json:"backpackInstances"`
	HeadquarterStock  []model.LowStockAggregate `json:"headquarterStock"`
}

// GetLowStock returns low-stock alerts: backpack rows for the calling volunteer plus
// per-(item, HQ) aggregates for inventory_admin callers.
func (h *InventoryInstanceHandler) GetLowStock(c *gin.Context) {
	resp := LowStockResponse{
		BackpackInstances: []model.InventoryInstance{},
		HeadquarterStock:  []model.LowStockAggregate{},
	}

	userIDVal, _ := c.Get(auth.UserIDKey)
	userID, _ := userIDVal.(int64)

	if userID > 0 && h.volunteerRepo != nil {
		if vol, err := h.volunteerRepo.GetByUserFK(context.Background(), userID); err == nil && vol != nil {
			if items, err := h.service.LowStockForVolunteer(context.Background(), vol.ID); err == nil && items != nil {
				resp.BackpackInstances = items
			}
		}
	}

	if auth.HasAnyRole(c, "inventory_admin", "admin") {
		if rows, err := h.service.LowStockByHeadquarter(context.Background()); err == nil && rows != nil {
			resp.HeadquarterStock = rows
		}
	}

	c.JSON(http.StatusOK, resp)
}
