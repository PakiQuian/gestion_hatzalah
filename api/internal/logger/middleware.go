package logger

import (
	"bytes"
	"io"
	"time"

	"github.com/gin-gonic/gin"
)

type responseBodyWriter struct {
	gin.ResponseWriter
	body *bytes.Buffer
}

func (w responseBodyWriter) Write(b []byte) (int, error) {
	w.body.Write(b)
	return w.ResponseWriter.Write(b)
}

// RequestLogger returns a Gin middleware that logs HTTP requests and responses
func RequestLogger(debug bool) gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		path := c.Request.URL.Path
		raw := c.Request.URL.RawQuery
		method := c.Request.Method

		// Log request details
		if debug {
			// Read request body for logging
			var requestBody []byte
			if c.Request.Body != nil {
				requestBody, _ = io.ReadAll(c.Request.Body)
				c.Request.Body = io.NopCloser(bytes.NewBuffer(requestBody))
			}

			Debug("Request: %s %s", method, path)
			if raw != "" {
				Debug("  Query: %s", raw)
			}
			Debug("  Headers: %v", c.Request.Header)
			if len(requestBody) > 0 && len(requestBody) < 10000 { // Limit body size for logging
				Debug("  Body: %s", string(requestBody))
			}
		} else {
			Info("Request: %s %s", method, path)
		}

		// Capture response body
		writer := &responseBodyWriter{
			ResponseWriter: c.Writer,
			body:           &bytes.Buffer{},
		}
		c.Writer = writer

		// Process request
		c.Next()

		// Calculate latency
		latency := time.Since(start)
		statusCode := c.Writer.Status()

		// Log response details
		if debug {
			Debug("Response: %s %s - Status: %d - Latency: %v", method, path, statusCode, latency)
			if writer.body.Len() > 0 && writer.body.Len() < 10000 { // Limit body size for logging
				Debug("  Body: %s", writer.body.String())
			}
		} else {
			Info("Response: %s %s - Status: %d - Latency: %v", method, path, statusCode, latency)
		}
	}
}

