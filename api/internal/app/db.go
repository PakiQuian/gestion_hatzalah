package app

import (
	"context"
	"database/sql"
	"log"

	_ "github.com/go-sql-driver/mysql"
	"github.com/uptrace/bun"
	"github.com/uptrace/bun/dialect/mysqldialect"
)

func ConnectDB(dsn string) *bun.DB {
	sqldb, err := sql.Open("mysql", dsn)
	if err != nil {
		log.Fatalf("Error opening DB: %v", err)
	}

	db := bun.NewDB(sqldb, mysqldialect.New())

	// Probar la conexión
	if err := db.PingContext(context.Background()); err != nil {
		log.Fatalf("Error connecting to DB: %v", err)
	}

	return db
}
