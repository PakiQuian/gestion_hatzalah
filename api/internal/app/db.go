package app

import (
	"context"
	"database/sql"
	"log"

	"gestion-hatzalah/internal/logger"

	_ "github.com/go-sql-driver/mysql"
	"github.com/uptrace/bun"
	"github.com/uptrace/bun/dialect/mysqldialect"
)

func ConnectDB(dsn string, debug bool) *bun.DB {
	sqldb, err := sql.Open("mysql", dsn)
	if err != nil {
		log.Fatalf("Error opening DB: %v", err)
	}

	db := bun.NewDB(sqldb, mysqldialect.New())

	// Add query hook for SQL logging when debug is enabled
	if debug {
		db.AddQueryHook(logger.NewQueryHook(debug))
		logger.Debug("SQL query logging enabled")
	}

	// Probar la conexión
	if err := db.PingContext(context.Background()); err != nil {
		log.Fatalf("Error connecting to DB: %v", err)
	}

	logger.Info("Database connection established")
	return db
}
