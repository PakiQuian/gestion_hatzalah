package main

import (
	"gestion-hatzalah/internal/app"
	"gestion-hatzalah/internal/handler"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/service"

	"github.com/gin-gonic/gin"
)

func main() {
	cfg := app.LoadConfig()
	db := app.ConnectDB(cfg.DB.DSN)

	userRepo := repository.NewUserRepository(db)
	userService := service.NewUserService(userRepo)
	userHandler := handler.NewUserHandler(userService)

	r := gin.Default()
	r.GET("/users", userHandler.List)
	r.POST("/users", userHandler.Create)

	r.Run(":" + cfg.Server.Port)
}
