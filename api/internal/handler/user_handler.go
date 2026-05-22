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

type UserHandler struct {
	service *service.UserService
}

type UserCreateRequest struct {
	Mail     string `json:"email" binding:"required"`
	Password string `json:"password" binding:"required"`
	Name     string `json:"name" binding:"required"`
	Lastname string `json:"lastName" binding:"required"`
}

func NewUserHandler(service *service.UserService) *UserHandler {
	return &UserHandler{service: service}
}

func (h *UserHandler) List(c *gin.Context) {
	users, err := h.service.ListUsers(context.Background())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if users == nil {
		users = []model.UserWithRoles{}
	}
	c.JSON(http.StatusOK, users)
}

func (h *UserHandler) Create(c *gin.Context) {
	var req UserCreateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user := &model.User{
		Mail:     req.Mail,
		Password: req.Password,
		Name:     req.Name,
		Lastname: req.Lastname,
	}

	if err := h.service.CreateUser(context.Background(), user); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, user)
}

func (h *UserHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	user, err := h.service.GetUserByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	c.JSON(http.StatusOK, user)
}

func (h *UserHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	var user model.User
	if err := c.ShouldBindJSON(&user); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user.ID = id

	if err := h.service.UpdateUser(context.Background(), &user); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, user)
}

func (h *UserHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	if err := h.service.DeleteUser(context.Background(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

type CreateUserWithRoleRequest struct {
	Email           string  `json:"email" binding:"required"`
	Password        string  `json:"password" binding:"required"`
	Name            string  `json:"name" binding:"required"`
	LastName        string  `json:"lastName" binding:"required"`
	RoleIDs         []int16 `json:"roleIds" binding:"required,min=1"`
	VolunteerNumber string  `json:"volunteerNumber"`
	EntryDate       string  `json:"entryDate"`
	IsInTraining    bool    `json:"isInTraining"`
}

func (h *UserHandler) CreateWithRole(c *gin.Context) {
	var req CreateUserWithRoleRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var entryDate time.Time
	if req.EntryDate != "" {
		var parseErr error
		entryDate, parseErr = time.Parse(time.RFC3339, req.EntryDate)
		if parseErr != nil {
			entryDate, parseErr = time.Parse("2006-01-02", req.EntryDate)
			if parseErr != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "invalid entryDate format, use RFC3339 or YYYY-MM-DD"})
				return
			}
		}
	}

	user, err := h.service.CreateUserWithRole(c.Request.Context(), service.CreateUserWithRoleParams{
		Mail:            req.Email,
		Password:        req.Password,
		Name:            req.Name,
		Lastname:        req.LastName,
		RoleIDs:         req.RoleIDs,
		VolunteerNumber: req.VolunteerNumber,
		EntryDate:       entryDate,
		IsInTraining:    req.IsInTraining,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, user)
}
