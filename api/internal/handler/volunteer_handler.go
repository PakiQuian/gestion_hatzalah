package handler

import (
	"context"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

type VolunteerHandler struct {
	service *service.VolunteerService
}

func NewVolunteerHandler(service *service.VolunteerService) *VolunteerHandler {
	return &VolunteerHandler{service: service}
}

func (h *VolunteerHandler) List(c *gin.Context) {
	search := c.Query("search")
	status := c.Query("status")
	volunteers, err := h.service.ListVolunteers(context.Background(), search, status)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if volunteers == nil {
		volunteers = []model.Volunteer{}
	}
	c.JSON(http.StatusOK, volunteers)
}

func (h *VolunteerHandler) Create(c *gin.Context) {
	var volunteer model.Volunteer
	if err := c.ShouldBindJSON(&volunteer); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateVolunteer(context.Background(), &volunteer); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, volunteer)
}

func (h *VolunteerHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid volunteer ID"})
		return
	}

	volunteer, err := h.service.GetVolunteerByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Volunteer not found"})
		return
	}

	c.JSON(http.StatusOK, volunteer)
}

func (h *VolunteerHandler) GetByVolunteerNumber(c *gin.Context) {
	volunteerNumber := c.Param("volunteerNumber")
	if volunteerNumber == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Volunteer number is required"})
		return
	}

	volunteer, err := h.service.GetVolunteerByVolunteerNumber(context.Background(), volunteerNumber)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Volunteer not found"})
		return
	}

	c.JSON(http.StatusOK, volunteer)
}

func (h *VolunteerHandler) GetByUserFK(c *gin.Context) {
	userFKStr := c.Param("userFK")
	userFK, err := strconv.ParseInt(userFKStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user FK"})
		return
	}

	volunteer, err := h.service.GetVolunteerByUserFK(context.Background(), userFK)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Volunteer not found"})
		return
	}

	c.JSON(http.StatusOK, volunteer)
}

func (h *VolunteerHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid volunteer ID"})
		return
	}

	var volunteer model.Volunteer
	if err := c.ShouldBindJSON(&volunteer); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	volunteer.ID = id

	if err := h.service.UpdateVolunteer(context.Background(), &volunteer); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, volunteer)
}

func (h *VolunteerHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid volunteer ID"})
		return
	}

	if err := h.service.DeleteVolunteer(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

type CreateFullVolunteerRequest struct {
	User struct {
		Email    string `json:"email" binding:"required"`
		Password string `json:"password" binding:"required"`
		Name     string `json:"name" binding:"required"`
		LastName string `json:"lastName" binding:"required"`
	} `json:"user"`
	Volunteer model.Volunteer `json:"volunteer"`
}

func (h *VolunteerHandler) CreateFull(c *gin.Context) {
	var req CreateFullVolunteerRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user := &model.User{
		Mail:     req.User.Email,
		Password: req.User.Password,
		Name:     req.User.Name,
		Lastname: req.User.LastName,
	}

	if err := h.service.CreateFullVolunteer(context.Background(), user, &req.Volunteer); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Clear sensitive data before sending
	user.Password = ""

	c.JSON(http.StatusCreated, gin.H{
		"user":      user,
		"volunteer": req.Volunteer,
	})
}
