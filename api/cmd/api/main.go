package main

import (
	"context"
	"os"
	"path/filepath"
	"time"

	"gestion-hatzalah/internal/app"
	"gestion-hatzalah/internal/auth"
	"gestion-hatzalah/internal/handler"
	"gestion-hatzalah/internal/logger"
	"gestion-hatzalah/internal/mailer"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/service"
	"gestion-hatzalah/internal/websocket"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	cfg := app.LoadConfig()

	// Initialize logger with debug mode
	logger.Init(cfg.Debug)
	if cfg.Debug {
		logger.Info("Debug mode enabled - verbose logging active")
	}

	db := app.ConnectDB(cfg.DB.DSN, cfg.Debug)

	auth.InitJWT(cfg.JWT.Secret)

	// Initialize mailer (inject into services as triggers are added)
	mailClient := mailer.NewSMTPMailer(
		cfg.Mail.Host,
		cfg.Mail.Port,
		cfg.Mail.From,
		cfg.Mail.Password,
	)
	_ = mailClient

	// Initialize Unit of Work
	uow := repository.NewUnitOfWork(db)

	// Initialize repositories
	userRepo := repository.NewUserRepository(db)
	apgarScoreRepo := repository.NewApgarScoreRepository(db)
	appliedTreatmentRepo := repository.NewAppliedTreatmentRepository(db)
	emergencyRepo := repository.NewEmergencyRepository(db)
	eventAttenderRepo := repository.NewEventAttenderRepository(db)
	eventTypeRepo := repository.NewEventTypeRepository(db)
	eventsRepo := repository.NewEventsRepository(db)
	glasgowComaScaleRepo := repository.NewGlasgowComaScaleRepository(db)
	headquartersRepo := repository.NewHeadquartersRepository(db)
	injuriesRepo := repository.NewInjuriesRepository(db)
	institutionRepo := repository.NewInstitutionRepository(db)
	inventoryInstanceRepo := repository.NewInventoryInstanceRepository(db)
	itemCategoryRepo := repository.NewItemCategoryRepository(db)
	itemRepo := repository.NewItemRepository(db)
	reportRepo := repository.NewReportRepository(db)
	vitalSignsRepo := repository.NewVitalSignsRepository(db)
	itemRequestRepo := repository.NewItemRequestRepository(db)
	volunteerRepo := repository.NewVolunteerRepository(db)
	volunteersXEmergencyRepo := repository.NewVolunteersXEmergencyRepository(db)

	// Initialize services
	userService := service.NewUserService(userRepo)
	apgarScoreService := service.NewApgarScoreService(apgarScoreRepo)
	appliedTreatmentService := service.NewAppliedTreatmentService(appliedTreatmentRepo)
	volunteersXEmergencyService := service.NewVolunteersXEmergencyService(volunteersXEmergencyRepo)
	emergencyService := service.NewEmergencyService(emergencyRepo, volunteersXEmergencyService, uow)
	eventAttenderService := service.NewEventAttenderService(eventAttenderRepo)
	eventTypeService := service.NewEventTypeService(eventTypeRepo)
	eventsService := service.NewEventsService(eventsRepo)
	glasgowComaScaleService := service.NewGlasgowComaScaleService(glasgowComaScaleRepo)
	headquartersService := service.NewHeadquartersService(headquartersRepo)
	injuriesService := service.NewInjuriesService(injuriesRepo)
	institutionService := service.NewInstitutionService(institutionRepo)
	inventoryInstanceService := service.NewInventoryInstanceService(inventoryInstanceRepo)
	itemCategoryService := service.NewItemCategoryService(itemCategoryRepo)
	itemService := service.NewItemService(itemRepo)
	sigDir := cfg.SignaturesDir
	if !filepath.IsAbs(sigDir) {
		if abs, err := filepath.Abs(sigDir); err == nil {
			sigDir = abs
		}
	}
	if err := os.MkdirAll(sigDir, 0o750); err != nil {
		logger.Error("Failed to create signatures directory %s: %v", sigDir, err)
	}
	reportService := service.NewReportService(reportRepo, emergencyService, uow, sigDir)
	vitalSignsService := service.NewVitalSignsService(vitalSignsRepo)
	itemRequestService := service.NewItemRequestService(itemRequestRepo)
	volunteerService := service.NewVolunteerService(volunteerRepo, uow)

	hub := websocket.NewHub()
	go hub.Run()
	emergencyService.SetHub(hub)
	reportService.SetHub(hub)
	inventoryInstanceService.SetHub(hub)

	// Batch job: broadcast expiring items every day at 3am
	go func() {
		for {
			now := time.Now()
			next3AM := time.Date(now.Year(), now.Month(), now.Day(), 3, 0, 0, 0, now.Location())
			if !now.Before(next3AM) {
				next3AM = next3AM.Add(24 * time.Hour)
			}
			time.Sleep(time.Until(next3AM))
			inventoryInstanceService.BroadcastExpiringSoon(context.Background())
			ticker := time.NewTicker(24 * time.Hour)
			for range ticker.C {
				inventoryInstanceService.BroadcastExpiringSoon(context.Background())
			}
		}
	}()

	// Initialize handlers
	authHandler := handler.NewAuthHandler(db)
	userHandler := handler.NewUserHandler(userService)
	apgarScoreHandler := handler.NewApgarScoreHandler(apgarScoreService)
	appliedTreatmentHandler := handler.NewAppliedTreatmentHandler(appliedTreatmentService)
	emergencyHandler := handler.NewEmergencyHandler(emergencyService)
	eventAttenderHandler := handler.NewEventAttenderHandler(eventAttenderService)
	eventTypeHandler := handler.NewEventTypeHandler(eventTypeService)
	eventsHandler := handler.NewEventsHandler(eventsService)
	glasgowComaScaleHandler := handler.NewGlasgowComaScaleHandler(glasgowComaScaleService)
	headquartersHandler := handler.NewHeadquartersHandler(headquartersService)
	injuriesHandler := handler.NewInjuriesHandler(injuriesService)
	institutionHandler := handler.NewInstitutionHandler(institutionService)
	inventoryInstanceHandler := handler.NewInventoryInstanceHandler(inventoryInstanceService)
	itemCategoryHandler := handler.NewItemCategoryHandler(itemCategoryService)
	itemHandler := handler.NewItemHandler(itemService)
	reportHandler := handler.NewReportHandler(reportService)
	vitalSignsHandler := handler.NewVitalSignsHandler(vitalSignsService)
	itemRequestHandler := handler.NewItemRequestHandler(itemRequestService)
	volunteerHandler := handler.NewVolunteerHandler(volunteerService)
	volunteersXEmergencyHandler := handler.NewVolunteersXEmergencyHandler(volunteersXEmergencyService, emergencyService)
	wsHandler := handler.NewWebSocketHandler(hub, emergencyService, inventoryInstanceService)

	// Set Gin mode based on debug
	if !cfg.Debug {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.Default()

	// Add request logging middleware
	r.Use(logger.RequestLogger(cfg.Debug))

	// Configure CORS
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	r.POST("/login", authHandler.Login)
	r.POST("/refresh", authHandler.Refresh)
	r.POST("/users", userHandler.Create)

	r.GET("/ws/emergencies", wsHandler.HandleWebSocket)

	r.Use(auth.JWTAuthMiddleware())

	r.GET("/profile", authHandler.Profile)
	r.POST("/logout", authHandler.Logout)

	// User endpoints
	r.GET("/users", userHandler.List)
	r.GET("/users/:id", userHandler.GetByID)
	r.PUT("/users/:id", userHandler.Update)
	r.DELETE("/users/:id", userHandler.Delete)

	// Apgar Score endpoints
	r.GET("/apgar-scores", apgarScoreHandler.List)
	r.POST("/apgar-scores", apgarScoreHandler.Create)
	r.GET("/apgar-scores/:id", apgarScoreHandler.GetByID)
	r.PUT("/apgar-scores/:id", apgarScoreHandler.Update)
	r.DELETE("/apgar-scores/:id", apgarScoreHandler.Delete)
	r.GET("/apgar-scores/report/:reportFK", apgarScoreHandler.GetByReportFK)
	r.GET("/apgar-scores/report/:reportFK/minute/:minute", apgarScoreHandler.GetByReportFKAndMinute)

	// Applied Treatment endpoints
	r.GET("/applied-treatments", appliedTreatmentHandler.List)
	r.POST("/applied-treatments", appliedTreatmentHandler.Create)
	r.GET("/applied-treatments/:id", appliedTreatmentHandler.GetByID)
	r.PUT("/applied-treatments/:id", appliedTreatmentHandler.Update)
	r.DELETE("/applied-treatments/:id", appliedTreatmentHandler.Delete)
	r.GET("/applied-treatments/report/:reportFK", appliedTreatmentHandler.GetByReportFK)
	r.GET("/applied-treatments/treatment-type/:treatmentType", appliedTreatmentHandler.GetByTreatmentType)

	// Emergency endpoints
	r.GET("/emergencies", emergencyHandler.List)
	r.POST("/emergencies", emergencyHandler.Create)
	r.POST("/emergencies/with-volunteers", emergencyHandler.CreateWithVolunteers)
	r.GET("/emergencies/:id", emergencyHandler.GetByID)
	r.GET("/emergencies/:id/volunteers", emergencyHandler.GetVolunteersByEmergency)
	r.PUT("/emergencies/:id", emergencyHandler.Update)
	r.DELETE("/emergencies/:id", emergencyHandler.Delete)
	r.GET("/emergencies/report/:reportFK", emergencyHandler.GetByReportFK)
	r.GET("/emergencies/patient/:dni", emergencyHandler.GetByPatientDNI)
	r.GET("/emergencies/date-range", emergencyHandler.GetByDateRange)

	// Event Attender endpoints
	r.GET("/event-attenders", eventAttenderHandler.List)
	r.POST("/event-attenders", eventAttenderHandler.Create)
	r.DELETE("/event-attenders/user/:userFK/event/:eventFK", eventAttenderHandler.Delete)
	r.GET("/event-attenders/user/:userFK", eventAttenderHandler.GetByUserFK)
	r.GET("/event-attenders/event/:eventFK", eventAttenderHandler.GetByEventFK)
	r.GET("/event-attenders/user/:userFK/event/:eventFK", eventAttenderHandler.GetByUserAndEvent)

	// Event Type endpoints
	r.GET("/event-types", eventTypeHandler.List)
	r.POST("/event-types", eventTypeHandler.Create)
	r.GET("/event-types/:id", eventTypeHandler.GetByID)
	r.PUT("/event-types/:id", eventTypeHandler.Update)
	r.DELETE("/event-types/:id", eventTypeHandler.Delete)
	r.GET("/event-types/name/:name", eventTypeHandler.GetByName)

	// Events endpoints
	r.GET("/events", eventsHandler.List)
	r.POST("/events", eventsHandler.Create)
	r.GET("/events/:id", eventsHandler.GetByID)
	r.PUT("/events/:id", eventsHandler.Update)
	r.DELETE("/events/:id", eventsHandler.Delete)
	r.GET("/events/event-type/:eventTypeFK", eventsHandler.GetByEventTypeFK)
	r.GET("/events/location/:location", eventsHandler.GetByLocation)
	r.GET("/events/mandatory", eventsHandler.GetMandatoryEvents)

	// Glasgow Coma Scale endpoints
	r.GET("/glasgow-coma-scales", glasgowComaScaleHandler.List)
	r.POST("/glasgow-coma-scales", glasgowComaScaleHandler.Create)
	r.GET("/glasgow-coma-scales/:id", glasgowComaScaleHandler.GetByID)
	r.PUT("/glasgow-coma-scales/:id", glasgowComaScaleHandler.Update)
	r.DELETE("/glasgow-coma-scales/:id", glasgowComaScaleHandler.Delete)
	r.GET("/glasgow-coma-scales/report/:reportFK", glasgowComaScaleHandler.GetByReportFK)
	r.GET("/glasgow-coma-scales/report/:reportFK/time/:recordTime", glasgowComaScaleHandler.GetByReportFKAndTime)

	// Headquarters endpoints
	r.GET("/headquarters", headquartersHandler.List)
	r.POST("/headquarters", headquartersHandler.Create)
	r.GET("/headquarters/:id", headquartersHandler.GetByID)
	r.PUT("/headquarters/:id", headquartersHandler.Update)
	r.DELETE("/headquarters/:id", headquartersHandler.Delete)
	r.GET("/headquarters/name/:name", headquartersHandler.GetByName)
	r.GET("/headquarters/address/:address", headquartersHandler.GetByAddress)

	// Injuries endpoints
	r.GET("/injuries", injuriesHandler.List)
	r.POST("/injuries", injuriesHandler.Create)
	r.GET("/injuries/:id", injuriesHandler.GetByID)
	r.PUT("/injuries/:id", injuriesHandler.Update)
	r.DELETE("/injuries/:id", injuriesHandler.Delete)
	r.GET("/injuries/report/:reportFK", injuriesHandler.GetByReportFK)
	r.GET("/injuries/injury-type/:injuryType", injuriesHandler.GetByInjuryType)
	r.GET("/injuries/location/:location", injuriesHandler.GetByLocation)

	// Institution endpoints
	r.GET("/institutions", institutionHandler.List)
	r.POST("/institutions", institutionHandler.Create)
	r.GET("/institutions/:id", institutionHandler.GetByID)
	r.PUT("/institutions/:id", institutionHandler.Update)
	r.DELETE("/institutions/:id", institutionHandler.Delete)
	r.GET("/institutions/name/:name", institutionHandler.GetByName)
	r.GET("/institutions/address/:address", institutionHandler.GetByAddress)

	// Item Request endpoints
	r.GET("/item-requests", itemRequestHandler.List)
	r.POST("/item-requests", itemRequestHandler.Create)
	r.GET("/item-requests/pending", itemRequestHandler.GetPending)
	r.GET("/item-requests/volunteer/:volunteerFK", itemRequestHandler.GetByVolunteerFK)
	r.GET("/item-requests/:id", itemRequestHandler.GetByID)
	r.PATCH("/item-requests/:id/ready", itemRequestHandler.MarkAsReady)
	r.DELETE("/item-requests/:id", itemRequestHandler.Delete)

	// Item Category endpoints
	r.GET("/item-categories", itemCategoryHandler.List)
	r.POST("/item-categories", itemCategoryHandler.Create)
	r.GET("/item-categories/:id", itemCategoryHandler.GetByID)
	r.PUT("/item-categories/:id", itemCategoryHandler.Update)
	r.DELETE("/item-categories/:id", itemCategoryHandler.Delete)
	r.GET("/item-categories/name/:name", itemCategoryHandler.GetByName)

	// Item endpoints
	r.GET("/items", itemHandler.List)
	r.POST("/items", itemHandler.Create)
	r.GET("/items/:id", itemHandler.GetByID)
	r.PUT("/items/:id", itemHandler.Update)
	r.DELETE("/items/:id", itemHandler.Delete)

	// Inventory Instance endpoints
	r.GET("/inventory-instances", inventoryInstanceHandler.List)
	r.POST("/inventory-instances", inventoryInstanceHandler.Create)
	r.GET("/inventory-instances/expiring-soon", inventoryInstanceHandler.GetExpiringSoon)
	r.GET("/inventory-instances/:id", inventoryInstanceHandler.GetByID)
	r.PUT("/inventory-instances/:id", inventoryInstanceHandler.Update)
	r.DELETE("/inventory-instances/:id", inventoryInstanceHandler.Delete)

	// Report endpoints
	r.GET("/reports", reportHandler.List)
	r.GET("/reports/my", reportHandler.ListMyReports)
	r.POST("/reports", reportHandler.Create)
	r.POST("/reports/:id/signature", reportHandler.UploadSignature)
	r.GET("/reports/:id/signature", reportHandler.GetSignature)
	r.GET("/reports/:id", reportHandler.GetByID)
	r.PUT("/reports/:id", reportHandler.Update)
	r.DELETE("/reports/:id", reportHandler.Delete)
	r.GET("/reports/report-number/:reportNumber", reportHandler.GetByReportNumber)
	r.GET("/reports/emergency/:emergencyID", reportHandler.GetByEmergencyID)

	// Vital Signs endpoints
	r.GET("/vital-signs", vitalSignsHandler.List)
	r.POST("/vital-signs", vitalSignsHandler.Create)
	r.GET("/vital-signs/:id", vitalSignsHandler.GetByID)
	r.PUT("/vital-signs/:id", vitalSignsHandler.Update)
	r.DELETE("/vital-signs/:id", vitalSignsHandler.Delete)
	r.GET("/vital-signs/report/:reportFK", vitalSignsHandler.GetByReportFK)
	r.GET("/vital-signs/report/:reportFK/time/:recordTime", vitalSignsHandler.GetByReportFKAndTime)
	r.GET("/vital-signs/avpu-scale/:avpuScale", vitalSignsHandler.GetByAVPUScale)

	// Volunteer endpoints
	r.GET("/volunteers", volunteerHandler.List)
	r.POST("/volunteers", volunteerHandler.Create)
	r.POST("/volunteers/full", volunteerHandler.CreateFull)
	r.GET("/volunteers/:id", volunteerHandler.GetByID)
	r.PUT("/volunteers/:id", volunteerHandler.Update)
	r.DELETE("/volunteers/:id", volunteerHandler.Delete)
	r.GET("/volunteers/volunteer-number/:volunteerNumber", volunteerHandler.GetByVolunteerNumber)
	r.GET("/volunteers/user/:userFK", volunteerHandler.GetByUserFK)

	// Volunteers X Emergency endpoints
	r.GET("/volunteers-x-emergency", volunteersXEmergencyHandler.List)
	r.POST("/volunteers-x-emergency", volunteersXEmergencyHandler.Create)
	r.DELETE("/volunteers-x-emergency/volunteer/:volunteerFK/emergency/:emergencyFK", volunteersXEmergencyHandler.Delete)
	r.GET("/volunteers-x-emergency/volunteer/:volunteerFK", volunteersXEmergencyHandler.GetByVolunteerFK)
	r.GET("/volunteers-x-emergency/emergency/:emergencyFK", volunteersXEmergencyHandler.GetByEmergencyFK)
	r.GET("/volunteers-x-emergency/volunteer/:volunteerFK/emergency/:emergencyFK", volunteersXEmergencyHandler.GetByVolunteerAndEmergency)

	port := cfg.Server.Port
	if port == "" {
		port = "8080"
	}
	logger.Info("Starting server on port %s", port)
	if err := r.Run(":" + port); err != nil {
		logger.Error("Failed to start server: %v", err)
	}
}
