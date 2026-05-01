package handler

import (
	"net/http"
	"strings"

	"gestion-hatzalah/internal/auth"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/security"

	"github.com/gin-gonic/gin"
	"github.com/uptrace/bun"
)

type AuthHandler struct {
	db       *bun.DB
	roleRepo *repository.RoleRepository
}

func NewAuthHandler(db *bun.DB, roleRepo *repository.RoleRepository) *AuthHandler {
	return &AuthHandler{db: db, roleRepo: roleRepo}
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type LoginResponse struct {
	AccessToken  string     `json:"accessToken"`
	RefreshToken string     `json:"refreshToken"`
	User         model.User `json:"user"`
	Roles        []string   `json:"roles"`
}

type RefreshRequest struct {
	RefreshToken string `json:"refreshToken" binding:"required"`
}

type RefreshResponse struct {
	AccessToken  string `json:"accessToken"`
	RefreshToken string `json:"refreshToken"`
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user model.User
	err := h.db.NewSelect().
		Model(&user).
		Where("mail = ?", req.Email).
		Scan(c.Request.Context())

	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
		return
	}

	valid, err := security.ComparePassword(user.Password, req.Password)
	if err != nil || !valid {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
		return
	}

	roles, err := h.roleRepo.GetRoleNamesForUser(c.Request.Context(), user.ID)
	if err != nil {
		roles = []string{}
	}

	accessToken, err := auth.GenerateAccessToken(user.ID, user.Mail, roles)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate access token"})
		return
	}

	refreshToken, err := auth.GenerateRefreshToken(user.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate refresh token"})
		return
	}

	// Clear sensitive data before sending
	user.Password = ""

	c.JSON(http.StatusOK, LoginResponse{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
		User:         user,
		Roles:        roles,
	})
}

func (h *AuthHandler) Profile(c *gin.Context) {
	userID, exists := c.Get(auth.UserIDKey)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user ID not found in token"})
		return
	}

	var user model.User
	err := h.db.NewSelect().
		Model(&user).
		Where("id = ?", userID).
		Scan(c.Request.Context())

	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}

	// Clear sensitive data before sending
	user.Password = ""

	c.JSON(http.StatusOK, user)
}

func (h *AuthHandler) Refresh(c *gin.Context) {
	var req RefreshRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if auth.IsTokenBlacklisted(req.RefreshToken) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "refresh token has been invalidated"})
		return
	}

	claims, err := auth.ParseToken(req.RefreshToken)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid or expired refresh token"})
		return
	}

	var user model.User
	err = h.db.NewSelect().
		Model(&user).
		Where("id = ?", claims.UserID).
		Scan(c.Request.Context())

	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not found"})
		return
	}

	auth.InvalidateToken(req.RefreshToken)

	roles, err := h.roleRepo.GetRoleNamesForUser(c.Request.Context(), user.ID)
	if err != nil {
		roles = []string{}
	}

	accessToken, err := auth.GenerateAccessToken(user.ID, user.Mail, roles)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate access token"})
		return
	}

	refreshToken, err := auth.GenerateRefreshToken(user.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate refresh token"})
		return
	}

	c.JSON(http.StatusOK, RefreshResponse{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
	})
}

func (h *AuthHandler) Logout(c *gin.Context) {
	authHeader := c.GetHeader("Authorization")
	if authHeader != "" {
		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) == 2 && parts[0] == "Bearer" {
			auth.InvalidateToken(parts[1])
		}
	}
	c.JSON(http.StatusOK, gin.H{"message": "logged out successfully"})
}
