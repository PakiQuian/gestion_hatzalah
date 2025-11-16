package logger

import (
	"fmt"
	"log"
	"os"
	"time"
)

// ANSI color codes
const (
	colorReset  = "\033[0m"
	colorGray   = "\033[90m"  // Bright black / gray
	colorGreen  = "\033[32m"  // Green for INFO
	colorYellow = "\033[33m"  // Yellow for WARNING
	colorRed    = "\033[31m"  // Red for ERROR
)

type Logger struct {
	debug bool
	*log.Logger
}

var defaultLogger *Logger

// Init initializes the default logger with debug mode
func Init(debug bool) {
	defaultLogger = &Logger{
		debug:  debug,
		Logger: log.New(os.Stdout, "", 0),
	}
}

// Get returns the default logger instance
func Get() *Logger {
	if defaultLogger == nil {
		Init(false)
	}
	return defaultLogger
}

// Debug logs a debug message if debug mode is enabled (in gray)
func (l *Logger) Debug(format string, v ...interface{}) {
	if l.debug {
		l.logWithPrefix("DEBUG", colorGray, format, v...)
	}
}

// Info logs an info message (in green)
func (l *Logger) Info(format string, v ...interface{}) {
	l.logWithPrefix("INFO", colorGreen, format, v...)
}

// Warning logs a warning message (in yellow)
func (l *Logger) Warning(format string, v ...interface{}) {
	l.logWithPrefix("WARNING", colorYellow, format, v...)
}

// Error logs an error message (in red)
func (l *Logger) Error(format string, v ...interface{}) {
	l.logWithPrefix("ERROR", colorRed, format, v...)
}

// logWithPrefix formats and logs a message with a prefix and color
func (l *Logger) logWithPrefix(level, color, format string, v ...interface{}) {
	timestamp := time.Now().Format("2006-01-02 15:04:05.000")
	message := fmt.Sprintf(format, v...)
	l.Printf("%s[%s] %s: %s%s", color, timestamp, level, message, colorReset)
}

// Package-level convenience functions
func Debug(format string, v ...interface{}) {
	Get().Debug(format, v...)
}

func Info(format string, v ...interface{}) {
	Get().Info(format, v...)
}

func Warning(format string, v ...interface{}) {
	Get().Warning(format, v...)
}

func Error(format string, v ...interface{}) {
	Get().Error(format, v...)
}

