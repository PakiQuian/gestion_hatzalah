package model_test

import (
	"testing"

	"gestion-hatzalah/internal/model"
)

func TestCanTransitionOrderStatus_Allowed(t *testing.T) {
	t.Parallel()

	allowed := []struct{ from, to string }{
		{model.OrderStatusPending, model.OrderStatusApproved},
		{model.OrderStatusPending, model.OrderStatusRejected},
		{model.OrderStatusPending, model.OrderStatusCancelled},
		{model.OrderStatusApproved, model.OrderStatusFulfilled},
		{model.OrderStatusApproved, model.OrderStatusRejected},
		{model.OrderStatusApproved, model.OrderStatusCancelled},
	}
	for _, c := range allowed {
		c := c
		t.Run(c.from+"->"+c.to, func(t *testing.T) {
			t.Parallel()
			if !model.CanTransitionOrderStatus(c.from, c.to) {
				t.Fatalf("expected transition %s->%s to be allowed", c.from, c.to)
			}
		})
	}
}

func TestCanTransitionOrderStatus_Forbidden(t *testing.T) {
	t.Parallel()

	forbidden := []struct{ from, to string }{
		{model.OrderStatusPending, model.OrderStatusFulfilled},  // skip approval
		{model.OrderStatusFulfilled, model.OrderStatusApproved}, // terminal
		{model.OrderStatusFulfilled, model.OrderStatusRejected},
		{model.OrderStatusRejected, model.OrderStatusApproved}, // terminal
		{model.OrderStatusCancelled, model.OrderStatusApproved},
		{model.OrderStatusApproved, model.OrderStatusPending}, // no go-back
		{"unknown", model.OrderStatusApproved},
	}
	for _, c := range forbidden {
		c := c
		t.Run(c.from+"->"+c.to, func(t *testing.T) {
			t.Parallel()
			if model.CanTransitionOrderStatus(c.from, c.to) {
				t.Fatalf("expected transition %s->%s to be forbidden", c.from, c.to)
			}
		})
	}
}
