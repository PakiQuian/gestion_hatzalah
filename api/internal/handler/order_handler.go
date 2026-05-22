package handler

import (
	"context"
	"errors"
	"net/http"
	"strconv"

	"gestion-hatzalah/internal/auth"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

type OrderHandler struct {
	service *service.OrderService
}

func NewOrderHandler(s *service.OrderService) *OrderHandler {
	return &OrderHandler{service: s}
}

func currentUserID(c *gin.Context) (int64, bool) {
	v, ok := c.Get(auth.UserIDKey)
	if !ok {
		return 0, false
	}
	id, ok := v.(int64)
	return id, ok
}

// Create POST /orders — body: CreateOrderInput; called by volunteers from mobile.
func (h *OrderHandler) Create(c *gin.Context) {
	userID, ok := currentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user ID not found in token"})
		return
	}
	var in service.CreateOrderInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	order, err := h.service.CreateOrderForUser(context.Background(), userID, in)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, order)
}

// List GET /orders — admin endpoint with optional ?status=&headquarterFK= filters.
func (h *OrderHandler) List(c *gin.Context) {
	status := c.Query("status")
	var hqFK *int64
	if v := c.Query("headquarterFK"); v != "" {
		if id, err := strconv.ParseInt(v, 10, 64); err == nil {
			hqFK = &id
		}
	}
	orders, err := h.service.ListOrders(context.Background(), status, hqFK)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if orders == nil {
		orders = []model.Order{}
	}
	c.JSON(http.StatusOK, orders)
}

// ListMine GET /orders/my — caller's orders, by their volunteer profile.
func (h *OrderHandler) ListMine(c *gin.Context) {
	userID, ok := currentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user ID not found in token"})
		return
	}
	orders, err := h.service.ListMyOrders(context.Background(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if orders == nil {
		orders = []model.Order{}
	}
	c.JSON(http.StatusOK, orders)
}

// GetByID GET /orders/:id
func (h *OrderHandler) GetByID(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order id"})
		return
	}
	order, err := h.service.GetOrderByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, order)
}

// Approve POST /orders/:id/approve
func (h *OrderHandler) Approve(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order id"})
		return
	}
	userID, _ := currentUserID(c)
	if err := h.service.ApproveOrder(context.Background(), id, userID); err != nil {
		c.JSON(orderErrStatus(err), gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

type rejectOrderRequest struct {
	Reason string `json:"reason"`
}

// Reject POST /orders/:id/reject
func (h *OrderHandler) Reject(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order id"})
		return
	}
	var body rejectOrderRequest
	_ = c.ShouldBindJSON(&body)
	userID, _ := currentUserID(c)
	if err := h.service.RejectOrder(context.Background(), id, userID, body.Reason); err != nil {
		c.JSON(orderErrStatus(err), gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

type fulfillOrderRequest struct {
	Allocations []service.FulfillmentAllocation `json:"allocations"`
}

// Fulfill POST /orders/:id/fulfill
func (h *OrderHandler) Fulfill(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order id"})
		return
	}
	var body fulfillOrderRequest
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	userID, _ := currentUserID(c)
	if err := h.service.FulfillOrder(context.Background(), id, body.Allocations, userID); err != nil {
		c.JSON(orderErrStatus(err), gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

// Deliver POST /orders/:id/deliver — confirms physical delivery of a refill order.
// Accessible by inventory_admin or the order's requester volunteer.
func (h *OrderHandler) Deliver(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order id"})
		return
	}
	userID, _ := currentUserID(c)

	// Load order to check requester before calling service (for non-admin callers).
	order, err := h.service.GetOrderByID(context.Background(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	isAdmin := auth.HasAnyRole(c, "inventory_admin")
	isRequester := order.RequesterVolunteer != nil && order.RequesterVolunteer.UserFK == userID
	if !isAdmin && !isRequester {
		c.JSON(http.StatusForbidden, gin.H{"error": "only the requester or an inventory admin may confirm delivery"})
		return
	}

	updated, err := h.service.DeliverOrder(context.Background(), id, userID)
	if err != nil {
		c.JSON(orderErrStatus(err), gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, updated)
}

// Availability GET /headquarters/:id/availability?itemFK=...
func (h *OrderHandler) Availability(c *gin.Context) {
	hqID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid headquarter id"})
		return
	}
	itemIDStr := c.Query("itemFK")
	if itemIDStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "itemFK is required"})
		return
	}
	itemID, err := strconv.ParseInt(itemIDStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid itemFK"})
		return
	}
	out, err := h.service.CheckLineAvailability(context.Background(), hqID, itemID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, out)
}

func orderErrStatus(err error) int {
	switch {
	case errors.Is(err, service.ErrOrderNotFound):
		return http.StatusNotFound
	case errors.Is(err, service.ErrNotAuthorized):
		return http.StatusForbidden
	case errors.Is(err, service.ErrInvalidOrderStatus),
		errors.Is(err, service.ErrInsufficientStock),
		errors.Is(err, service.ErrInstanceWrongLocation),
		errors.Is(err, service.ErrInstanceWrongItem),
		errors.Is(err, service.ErrFulfillmentUnderquoted),
		errors.Is(err, service.ErrNotRefillOrder):
		return http.StatusBadRequest
	default:
		return http.StatusBadRequest
	}
}
