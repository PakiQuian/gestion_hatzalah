package logger

import (
	"context"
	"time"

	"github.com/uptrace/bun"
)

// QueryHook logs SQL queries when debug mode is enabled
type QueryHook struct {
	debug bool
}

func NewQueryHook(debug bool) *QueryHook {
	return &QueryHook{debug: debug}
}

func (h *QueryHook) BeforeQuery(ctx context.Context, event *bun.QueryEvent) context.Context {
	return ctx
}

func (h *QueryHook) AfterQuery(ctx context.Context, event *bun.QueryEvent) {
	if !h.debug {
		return
	}

	duration := time.Since(event.StartTime)

	Debug("SQL Query:")
	Debug("  Operation: %s", event.Operation())
	Debug("  Query: %s", event.Query)
	Debug("  Duration: %v", duration)
	if event.Err != nil {
		Error("  Error: %v", event.Err)
	}
}
