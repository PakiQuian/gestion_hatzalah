package handler

import (
	"encoding/json"
	"net/http"
	"strings"

	"gestion-hatzalah/internal/auth"
	"gestion-hatzalah/internal/service"
	ws "gestion-hatzalah/internal/websocket"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

type WebSocketHandler struct {
	hub                      *ws.Hub
	emergencyService         *service.EmergencyService
	inventoryInstanceService *service.InventoryInstanceService
}

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

func NewWebSocketHandler(hub *ws.Hub, emergencyService *service.EmergencyService, inventoryInstanceService *service.InventoryInstanceService) *WebSocketHandler {
	return &WebSocketHandler{
		hub:                      hub,
		emergencyService:         emergencyService,
		inventoryInstanceService: inventoryInstanceService,
	}
}

func (h *WebSocketHandler) HandleWebSocket(c *gin.Context) {
	var tokenStr string
	authHeader := c.GetHeader("Authorization")

	if authHeader != "" {
		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) == 2 && parts[0] == "Bearer" {
			tokenStr = parts[1]
		}
	}

	if tokenStr == "" {
		tokenStr = c.Query("token")
	}

	if tokenStr == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "authorization required"})
		return
	}

	if auth.IsTokenBlacklisted(tokenStr) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "token has been invalidated"})
		return
	}

	claims, err := auth.ParseToken(tokenStr)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid or expired token"})
		return
	}

	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return
	}

	client := ws.NewClient(h.hub, conn, claims.UserID)

	h.hub.AddClient(client)

	activeEmergencies, err := h.emergencyService.GetActiveEmergenciesByUserID(c.Request.Context(), claims.UserID)
	if err == nil {
		msg := ws.Message{
			Type:    "active_emergencies",
			Payload: activeEmergencies,
		}
		data, err := json.Marshal(msg)
		if err == nil {
			client.Send(data)
		}
	}

	expiring, err := h.inventoryInstanceService.GetExpiringSoon(c.Request.Context(), service.ExpiryAlertDays)
	if err == nil && len(expiring) > 0 {
		msg := ws.Message{
			Type:    "expiring_items",
			Payload: expiring,
		}
		data, err := json.Marshal(msg)
		if err == nil {
			client.Send(data)
		}
	}

	go client.Handle()
}
