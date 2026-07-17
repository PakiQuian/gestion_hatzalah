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

	mailClient := mailer.NewSMTPMailer(
		cfg.Mail.Host,
		cfg.Mail.Port,
		cfg.Mail.From,
		cfg.Mail.Password,
	)

	// Initialize Unit of Work
	uow := repository.NewUnitOfWork(db)

	// Initialize repositories
	roleRepo := repository.NewRoleRepository(db)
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
	responsibleInstitutionRepo := repository.NewResponsibleInstitutionRepository(db)
	responsibleHeadquarterRepo := repository.NewResponsibleHeadquarterRepository(db)
	inventoryInstanceRepo := repository.NewInventoryInstanceRepository(db)
	itemCategoryRepo := repository.NewItemCategoryRepository(db)
	itemRepo := repository.NewItemRepository(db)
	reportRepo := repository.NewReportRepository(db)
	consumptionLogRepo := repository.NewConsumptionLogRepository(db)
	vitalSignsRepo := repository.NewVitalSignsRepository(db)
	itemRequestRepo := repository.NewItemRequestRepository(db)
	orderRepo := repository.NewOrderRepository(db)
	volunteerRepo := repository.NewVolunteerRepository(db)
	trainingRepo := repository.NewTrainingRepository(db)
	volunteersXEmergencyRepo := repository.NewVolunteersXEmergencyRepository(db)

	// Initialize services
	roleService := service.NewRoleService(roleRepo)
	userService := service.NewUserService(userRepo, uow)
	apgarScoreService := service.NewApgarScoreService(apgarScoreRepo)
	appliedTreatmentService := service.NewAppliedTreatmentService(appliedTreatmentRepo)
	volunteersXEmergencyService := service.NewVolunteersXEmergencyService(volunteersXEmergencyRepo, volunteerRepo)
	emergencyService := service.NewEmergencyService(emergencyRepo, volunteersXEmergencyService, uow)
	eventAttenderService := service.NewEventAttenderService(eventAttenderRepo)
	eventTypeService := service.NewEventTypeService(eventTypeRepo)
	eventsService := service.NewEventsService(eventsRepo, mailClient, userRepo, volunteerRepo)
	glasgowComaScaleService := service.NewGlasgowComaScaleService(glasgowComaScaleRepo)
	headquartersService := service.NewHeadquartersService(headquartersRepo)
	injuriesService := service.NewInjuriesService(injuriesRepo)
	institutionService := service.NewInstitutionService(institutionRepo)
	responsibleInstitutionService := service.NewResponsibleInstitutionService(responsibleInstitutionRepo)
	responsibleHeadquarterService := service.NewResponsibleHeadquarterService(responsibleHeadquarterRepo)
	inventoryInstanceService := service.NewInventoryInstanceService(inventoryInstanceRepo, mailClient, userRepo, itemRepo, cfg.FrontendURL)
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
	reportService := service.NewReportService(
		reportRepo,
		emergencyService,
		volunteerRepo,
		inventoryInstanceRepo,
		volunteersXEmergencyRepo,
		uow,
		sigDir,
	)
	vitalSignsService := service.NewVitalSignsService(vitalSignsRepo)
	itemRequestService := service.NewItemRequestService(itemRequestRepo)
	orderService := service.NewOrderService(orderRepo, inventoryInstanceRepo, volunteerRepo, itemRepo, responsibleInstitutionRepo, responsibleHeadquarterRepo, uow)
	consumptionLogService := service.NewConsumptionLogService(consumptionLogRepo)
	volunteerService := service.NewVolunteerService(volunteerRepo, uow)
	trainingService := service.NewTrainingService(trainingRepo, roleRepo, uow)

	hub := websocket.NewHub()
	go hub.Run()
	emergencyService.SetHub(hub)
	reportService.SetHub(hub)
	orderService.SetHub(hub)

	// Daily job: send inventory alerts (expiring items + pending maintenance) at 8am.
	go func() {
		for {
			now := time.Now()
			next8AM := time.Date(now.Year(), now.Month(), now.Day(), 18, 37, 0, 0, now.Location())
			if !now.Before(next8AM) {
				next8AM = next8AM.Add(24 * time.Hour)
			}
			time.Sleep(time.Until(next8AM))
			inventoryInstanceService.NotifyAlerts(context.Background())
			inventoryInstanceService.NotifyLocationAlerts(context.Background())
			inventoryInstanceService.NotifyLowStockAlerts(context.Background())
			ticker := time.NewTicker(24 * time.Hour)
			for range ticker.C {
				inventoryInstanceService.NotifyAlerts(context.Background())
				inventoryInstanceService.NotifyLocationAlerts(context.Background())
				inventoryInstanceService.NotifyLowStockAlerts(context.Background())
			}
		}
	}()

	// Initialize handlers
	roleHandler := handler.NewRoleHandler(roleService)
	authHandler := handler.NewAuthHandler(db, roleRepo)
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
	responsibleInstitutionHandler := handler.NewResponsibleInstitutionHandler(responsibleInstitutionService)
	responsibleHeadquarterHandler := handler.NewResponsibleHeadquarterHandler(responsibleHeadquarterService)
	inventoryInstanceHandler := handler.NewInventoryInstanceHandler(inventoryInstanceService, volunteerRepo)
	orderHandler := handler.NewOrderHandler(orderService)
	itemCategoryHandler := handler.NewItemCategoryHandler(itemCategoryService)
	itemHandler := handler.NewItemHandler(itemService)
	reportHandler := handler.NewReportHandler(reportService)
	consumptionLogHandler := handler.NewConsumptionLogHandler(consumptionLogService)
	vitalSignsHandler := handler.NewVitalSignsHandler(vitalSignsService)
	itemRequestHandler := handler.NewItemRequestHandler(itemRequestService)
	volunteerHandler := handler.NewVolunteerHandler(volunteerService)
	trainingHandler := handler.NewTrainingHandler(trainingService, volunteerRepo)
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

	r.GET("/ws/emergencies", wsHandler.HandleWebSocket)

	r.Use(auth.JWTAuthMiddleware())

	r.GET("/profile", authHandler.Profile)
	r.POST("/logout", authHandler.Logout)

	// Roles (admin only)
	r.GET("/roles", auth.RequireRole("admin"), roleHandler.List)
	r.GET("/users/:id/roles", auth.RequireRole("admin"), roleHandler.GetUserRoles)
	r.POST("/users/:id/roles", auth.RequireRole("admin"), roleHandler.AssignRole)
	r.DELETE("/users/:id/roles/:roleId", auth.RequireRole("admin"), roleHandler.RemoveRole)

	// User endpoints (admin only)
	r.GET("/users", auth.RequireRole("admin"), userHandler.List)
	r.POST("/users", auth.RequireRole("admin"), userHandler.Create)
	r.POST("/users/with-role", auth.RequireRole("admin"), userHandler.CreateWithRole)
	r.GET("/users/:id", auth.RequireRole("admin"), userHandler.GetByID)
	r.PUT("/users/:id", auth.RequireRole("admin"), userHandler.Update)
	r.DELETE("/users/:id", auth.RequireRole("admin"), userHandler.Delete)

	// Apgar Score endpoints (emergency_admin)
	r.GET("/apgar-scores", auth.RequireRole("emergency_admin"), apgarScoreHandler.List)
	r.POST("/apgar-scores", auth.RequireRole("emergency_admin"), apgarScoreHandler.Create)
	r.GET("/apgar-scores/:id", auth.RequireRole("emergency_admin"), apgarScoreHandler.GetByID)
	r.PUT("/apgar-scores/:id", auth.RequireRole("emergency_admin"), apgarScoreHandler.Update)
	r.DELETE("/apgar-scores/:id", auth.RequireRole("emergency_admin"), apgarScoreHandler.Delete)
	r.GET("/apgar-scores/report/:reportFK", auth.RequireRole("emergency_admin"), apgarScoreHandler.GetByReportFK)
	r.GET("/apgar-scores/report/:reportFK/minute/:minute", auth.RequireRole("emergency_admin"), apgarScoreHandler.GetByReportFKAndMinute)

	// Applied Treatment endpoints (emergency_admin)
	r.GET("/applied-treatments", auth.RequireRole("emergency_admin"), appliedTreatmentHandler.List)
	r.POST("/applied-treatments", auth.RequireRole("emergency_admin"), appliedTreatmentHandler.Create)
	r.GET("/applied-treatments/:id", auth.RequireRole("emergency_admin"), appliedTreatmentHandler.GetByID)
	r.PUT("/applied-treatments/:id", auth.RequireRole("emergency_admin"), appliedTreatmentHandler.Update)
	r.DELETE("/applied-treatments/:id", auth.RequireRole("emergency_admin"), appliedTreatmentHandler.Delete)
	r.GET("/applied-treatments/report/:reportFK", auth.RequireRole("emergency_admin"), appliedTreatmentHandler.GetByReportFK)
	r.GET("/applied-treatments/treatment-type/:treatmentType", auth.RequireRole("emergency_admin"), appliedTreatmentHandler.GetByTreatmentType)

	// Emergency endpoints (emergency_admin; volunteer can read their own assignments)
	r.GET("/emergencies", auth.RequireRole("emergency_admin"), emergencyHandler.List)
	r.POST("/emergencies", auth.RequireRole("emergency_admin"), emergencyHandler.Create)
	r.POST("/emergencies/with-volunteers", auth.RequireRole("emergency_admin"), emergencyHandler.CreateWithVolunteers)
	r.GET("/emergencies/:id", auth.RequireRole("emergency_admin", "volunteer"), emergencyHandler.GetByID)
	r.GET("/emergencies/:id/volunteers", auth.RequireRole("emergency_admin"), emergencyHandler.GetVolunteersByEmergency)
	r.PUT("/emergencies/:id", auth.RequireRole("emergency_admin"), emergencyHandler.Update)
	r.DELETE("/emergencies/:id", auth.RequireRole("emergency_admin"), emergencyHandler.Delete)
	r.GET("/emergencies/report/:reportFK", auth.RequireRole("emergency_admin"), emergencyHandler.GetByReportFK)
	r.GET("/emergencies/patient/:dni", auth.RequireRole("emergency_admin"), emergencyHandler.GetByPatientDNI)
	r.GET("/emergencies/date-range", auth.RequireRole("emergency_admin"), emergencyHandler.GetByDateRange)

	// Event Attender endpoints (event_admin + volunteer for own attendance)
	r.GET("/event-attenders", auth.RequireRole("event_admin"), eventAttenderHandler.List)
	r.POST("/event-attenders", auth.RequireRole("event_admin", "volunteer"), eventAttenderHandler.Create)
	r.DELETE("/event-attenders/user/:userFK/event/:eventFK", auth.RequireRole("event_admin", "volunteer"), eventAttenderHandler.Delete)
	r.GET("/event-attenders/user/:userFK", auth.RequireRole("event_admin", "volunteer"), eventAttenderHandler.GetByUserFK)
	r.GET("/event-attenders/event/:eventFK", auth.RequireRole("event_admin"), eventAttenderHandler.GetByEventFK)
	r.GET("/event-attenders/user/:userFK/event/:eventFK", auth.RequireRole("event_admin", "volunteer"), eventAttenderHandler.GetByUserAndEvent)

	// Event Type endpoints (event_admin)
	r.GET("/event-types", auth.RequireRole("event_admin", "volunteer"), eventTypeHandler.List)
	r.POST("/event-types", auth.RequireRole("event_admin"), eventTypeHandler.Create)
	r.GET("/event-types/:id", auth.RequireRole("event_admin", "volunteer"), eventTypeHandler.GetByID)
	r.PUT("/event-types/:id", auth.RequireRole("event_admin"), eventTypeHandler.Update)
	r.DELETE("/event-types/:id", auth.RequireRole("event_admin"), eventTypeHandler.Delete)
	r.GET("/event-types/name/:name", auth.RequireRole("event_admin", "volunteer"), eventTypeHandler.GetByName)

	// Events endpoints (event_admin; volunteer can read)
	r.GET("/events", auth.RequireRole("event_admin", "volunteer"), eventsHandler.List)
	r.POST("/events", auth.RequireRole("event_admin"), eventsHandler.Create)
	r.GET("/events/:id", auth.RequireRole("event_admin", "volunteer"), eventsHandler.GetByID)
	r.PUT("/events/:id", auth.RequireRole("event_admin"), eventsHandler.Update)
	r.DELETE("/events/:id", auth.RequireRole("event_admin"), eventsHandler.Delete)
	r.GET("/events/event-type/:eventTypeFK", auth.RequireRole("event_admin", "volunteer"), eventsHandler.GetByEventTypeFK)
	r.GET("/events/location/:location", auth.RequireRole("event_admin", "volunteer"), eventsHandler.GetByLocation)
	r.GET("/events/mandatory", auth.RequireRole("event_admin", "volunteer"), eventsHandler.GetMandatoryEvents)
	r.GET("/events/mandatory/missed-attendance", auth.RequireRole("event_admin"), eventsHandler.GetMandatoryMissedAttendance)

	// Glasgow Coma Scale endpoints (emergency_admin)
	r.GET("/glasgow-coma-scales", auth.RequireRole("emergency_admin"), glasgowComaScaleHandler.List)
	r.POST("/glasgow-coma-scales", auth.RequireRole("emergency_admin"), glasgowComaScaleHandler.Create)
	r.GET("/glasgow-coma-scales/:id", auth.RequireRole("emergency_admin"), glasgowComaScaleHandler.GetByID)
	r.PUT("/glasgow-coma-scales/:id", auth.RequireRole("emergency_admin"), glasgowComaScaleHandler.Update)
	r.DELETE("/glasgow-coma-scales/:id", auth.RequireRole("emergency_admin"), glasgowComaScaleHandler.Delete)
	r.GET("/glasgow-coma-scales/report/:reportFK", auth.RequireRole("emergency_admin"), glasgowComaScaleHandler.GetByReportFK)
	r.GET("/glasgow-coma-scales/report/:reportFK/time/:recordTime", auth.RequireRole("emergency_admin"), glasgowComaScaleHandler.GetByReportFKAndTime)

	// Headquarters endpoints (admin)
	r.GET("/headquarters", auth.RequireRole("admin", "volunteer"), headquartersHandler.List)
	r.POST("/headquarters", auth.RequireRole("admin"), headquartersHandler.Create)
	r.GET("/headquarters/:id", auth.RequireRole("admin", "volunteer"), headquartersHandler.GetByID)
	r.PUT("/headquarters/:id", auth.RequireRole("admin"), headquartersHandler.Update)
	r.DELETE("/headquarters/:id", auth.RequireRole("admin"), headquartersHandler.Delete)
	r.GET("/headquarters/name/:name", auth.RequireRole("admin", "volunteer"), headquartersHandler.GetByName)
	r.GET("/headquarters/address/:address", auth.RequireRole("admin", "volunteer"), headquartersHandler.GetByAddress)
	r.GET("/headquarters/:id/responsibles", auth.RequireRole("admin"), responsibleHeadquarterHandler.GetByHeadquarter)
	r.POST("/headquarters/:id/responsibles", auth.RequireRole("admin"), responsibleHeadquarterHandler.Create)
	r.DELETE("/headquarters/:id/responsibles/:userFK", auth.RequireRole("admin"), responsibleHeadquarterHandler.Delete)

	// Injuries endpoints (emergency_admin)
	r.GET("/injuries", auth.RequireRole("emergency_admin"), injuriesHandler.List)
	r.POST("/injuries", auth.RequireRole("emergency_admin"), injuriesHandler.Create)
	r.GET("/injuries/:id", auth.RequireRole("emergency_admin"), injuriesHandler.GetByID)
	r.PUT("/injuries/:id", auth.RequireRole("emergency_admin"), injuriesHandler.Update)
	r.DELETE("/injuries/:id", auth.RequireRole("emergency_admin"), injuriesHandler.Delete)
	r.GET("/injuries/report/:reportFK", auth.RequireRole("emergency_admin"), injuriesHandler.GetByReportFK)
	r.GET("/injuries/injury-type/:injuryType", auth.RequireRole("emergency_admin"), injuriesHandler.GetByInjuryType)
	r.GET("/injuries/location/:location", auth.RequireRole("emergency_admin"), injuriesHandler.GetByLocation)

	// Institution public endpoint (any authenticated user)
	r.GET("/institutions/public", institutionHandler.ListPublic)

	// Institution endpoints (admin)
	r.GET("/institutions", auth.RequireRole("admin"), institutionHandler.List)
	r.POST("/institutions", auth.RequireRole("admin"), institutionHandler.Create)
	r.GET("/institutions/:id", auth.RequireRole("admin"), institutionHandler.GetByID)
	r.PUT("/institutions/:id", auth.RequireRole("admin"), institutionHandler.Update)
	r.DELETE("/institutions/:id", auth.RequireRole("admin"), institutionHandler.Delete)
	r.GET("/institutions/name/:name", auth.RequireRole("admin"), institutionHandler.GetByName)
	r.GET("/institutions/address/:address", auth.RequireRole("admin"), institutionHandler.GetByAddress)
	r.GET("/institutions/:id/responsibles", auth.RequireRole("admin"), responsibleInstitutionHandler.GetByInstitution)
	r.POST("/institutions/:id/responsibles", auth.RequireRole("admin"), responsibleInstitutionHandler.Create)
	r.DELETE("/institutions/:id/responsibles/:userFK", auth.RequireRole("admin"), responsibleInstitutionHandler.Delete)

	// Item Request endpoints (inventory_admin; volunteer for own requests)
	r.GET("/item-requests", auth.RequireRole("inventory_admin"), itemRequestHandler.List)
	r.POST("/item-requests", auth.RequireRole("inventory_admin", "volunteer"), itemRequestHandler.Create)
	r.GET("/item-requests/pending", auth.RequireRole("inventory_admin"), itemRequestHandler.GetPending)
	r.GET("/item-requests/volunteer/:volunteerFK", auth.RequireRole("inventory_admin", "volunteer"), itemRequestHandler.GetByVolunteerFK)
	r.GET("/item-requests/:id", auth.RequireRole("inventory_admin", "volunteer"), itemRequestHandler.GetByID)
	r.PATCH("/item-requests/:id/ready", auth.RequireRole("inventory_admin"), itemRequestHandler.MarkAsReady)
	r.DELETE("/item-requests/:id", auth.RequireRole("inventory_admin"), itemRequestHandler.Delete)

	// Item Category endpoints (inventory_admin)
	r.GET("/item-categories", auth.RequireRole("inventory_admin"), itemCategoryHandler.List)
	r.POST("/item-categories", auth.RequireRole("inventory_admin"), itemCategoryHandler.Create)
	r.GET("/item-categories/:id", auth.RequireRole("inventory_admin"), itemCategoryHandler.GetByID)
	r.PUT("/item-categories/:id", auth.RequireRole("inventory_admin"), itemCategoryHandler.Update)
	r.DELETE("/item-categories/:id", auth.RequireRole("inventory_admin"), itemCategoryHandler.Delete)
	r.GET("/item-categories/name/:name", auth.RequireRole("inventory_admin"), itemCategoryHandler.GetByName)

	// Item endpoints (inventory_admin writes; volunteer reads for mobile)
	r.GET("/items", auth.RequireRole("inventory_admin", "volunteer"), itemHandler.List)
	r.POST("/items", auth.RequireRole("inventory_admin"), itemHandler.Create)
	r.GET("/items/:id", auth.RequireRole("inventory_admin", "volunteer"), itemHandler.GetByID)
	r.PUT("/items/:id", auth.RequireRole("inventory_admin"), itemHandler.Update)
	r.DELETE("/items/:id", auth.RequireRole("inventory_admin"), itemHandler.Delete)

	// Inventory Instance endpoints (inventory_admin writes; volunteers use /my)
	r.GET("/inventory-instances/my", inventoryInstanceHandler.ListMy) // any authenticated user
	r.GET("/inventory-instances", auth.RequireRole("inventory_admin", "volunteer"), inventoryInstanceHandler.List)
	r.POST("/inventory-instances", auth.RequireRole("inventory_admin"), inventoryInstanceHandler.Create)
	r.GET("/inventory-instances/expiring-soon", auth.RequireRole("inventory_admin", "volunteer"), inventoryInstanceHandler.GetExpiringSoon)
	r.GET("/inventory-instances/low-stock", auth.RequireRole("inventory_admin", "volunteer"), inventoryInstanceHandler.GetLowStock)
	r.GET("/inventory-instances/:id", auth.RequireRole("inventory_admin", "volunteer"), inventoryInstanceHandler.GetByID)
	r.PUT("/inventory-instances/:id", auth.RequireRole("inventory_admin"), inventoryInstanceHandler.Update)
	r.DELETE("/inventory-instances/:id", auth.RequireRole("inventory_admin"), inventoryInstanceHandler.Delete)

	// Refill orders (multi-line) — volunteers create from mobile, inventory_admin manages.
	r.POST("/orders", auth.RequireRole("inventory_admin", "volunteer"), orderHandler.Create)
	r.GET("/orders", auth.RequireRole("inventory_admin"), orderHandler.List)
	r.GET("/orders/my", auth.RequireRole("inventory_admin", "volunteer"), orderHandler.ListMine)
	r.GET("/orders/:id", auth.RequireRole("inventory_admin", "volunteer"), orderHandler.GetByID)
	r.POST("/orders/:id/approve", auth.RequireRole("inventory_admin"), orderHandler.Approve)
	r.POST("/orders/:id/reject", auth.RequireRole("inventory_admin"), orderHandler.Reject)
	r.POST("/orders/:id/fulfill", auth.RequireRole("inventory_admin"), orderHandler.Fulfill)
	r.POST("/orders/:id/deliver", auth.RequireRole("inventory_admin", "volunteer"), orderHandler.Deliver)
	r.GET("/headquarters/:id/availability", auth.RequireRole("inventory_admin"), orderHandler.Availability)

	// Consumption Log endpoints (inventory_admin)
	r.GET("/consumption-logs", auth.RequireRole("inventory_admin"), consumptionLogHandler.List)
	r.POST("/consumption-logs", auth.RequireRole("inventory_admin"), consumptionLogHandler.Create)
	r.GET("/consumption-logs/:id", auth.RequireRole("inventory_admin"), consumptionLogHandler.GetByID)
	r.DELETE("/consumption-logs/:id", auth.RequireRole("inventory_admin"), consumptionLogHandler.Delete)

	// Report endpoints (emergency_admin; volunteer creates own reports from mobile + reads own)
	r.GET("/reports", auth.RequireRole("emergency_admin"), reportHandler.List)
	r.GET("/reports/my", auth.RequireRole("emergency_admin", "volunteer"), reportHandler.ListMyReports)
	r.GET("/reports/my/pending-insumos", auth.RequireRole("emergency_admin", "volunteer"), reportHandler.ListMyPendingInsumos)
	r.POST("/reports", auth.RequireRole("emergency_admin", "volunteer"), reportHandler.Create)
	r.POST("/reports/:id/complete-insumos", auth.RequireRole("emergency_admin", "volunteer"), reportHandler.CompleteInsumos)
	r.POST("/reports/:id/signature", auth.RequireRole("emergency_admin", "volunteer"), reportHandler.UploadSignature)
	r.GET("/reports/:id/signature", auth.RequireRole("emergency_admin", "volunteer"), reportHandler.GetSignature)
	r.GET("/reports/:id/consumption-logs", auth.RequireRole("emergency_admin", "volunteer"), consumptionLogHandler.ListByReport)
	r.GET("/reports/:id", auth.RequireRole("emergency_admin", "volunteer"), reportHandler.GetByID)
	r.PUT("/reports/:id", auth.RequireRole("emergency_admin"), reportHandler.Update)
	r.DELETE("/reports/:id", auth.RequireRole("emergency_admin"), reportHandler.Delete)
	r.GET("/reports/report-number/:reportNumber", auth.RequireRole("emergency_admin"), reportHandler.GetByReportNumber)
	r.GET("/reports/emergency/:emergencyID", auth.RequireRole("emergency_admin"), reportHandler.GetByEmergencyID)

	// Vital Signs endpoints (emergency_admin)
	r.GET("/vital-signs", auth.RequireRole("emergency_admin"), vitalSignsHandler.List)
	r.POST("/vital-signs", auth.RequireRole("emergency_admin"), vitalSignsHandler.Create)
	r.GET("/vital-signs/:id", auth.RequireRole("emergency_admin"), vitalSignsHandler.GetByID)
	r.PUT("/vital-signs/:id", auth.RequireRole("emergency_admin"), vitalSignsHandler.Update)
	r.DELETE("/vital-signs/:id", auth.RequireRole("emergency_admin"), vitalSignsHandler.Delete)
	r.GET("/vital-signs/report/:reportFK", auth.RequireRole("emergency_admin"), vitalSignsHandler.GetByReportFK)
	r.GET("/vital-signs/report/:reportFK/time/:recordTime", auth.RequireRole("emergency_admin"), vitalSignsHandler.GetByReportFKAndTime)
	r.GET("/vital-signs/avpu-scale/:avpuScale", auth.RequireRole("emergency_admin"), vitalSignsHandler.GetByAVPUScale)

	// Training endpoints (admin + volunteer_admin)
	r.GET("/training/phases", auth.RequireRole("admin", "volunteer_admin"), trainingHandler.ListPhases)
	r.POST("/training/phases", auth.RequireRole("admin", "volunteer_admin"), trainingHandler.CreatePhase)
	r.PUT("/training/phases/reorder", auth.RequireRole("admin", "volunteer_admin"), trainingHandler.ReorderPhases)
	r.PUT("/training/phases/:id", auth.RequireRole("admin", "volunteer_admin"), trainingHandler.UpdatePhase)
	r.DELETE("/training/phases/:id", auth.RequireRole("admin", "volunteer_admin"), trainingHandler.DeletePhase)
	r.GET("/training/volunteers", auth.RequireRole("admin", "volunteer_admin"), trainingHandler.ListInTrainingVolunteers)
	r.GET("/volunteers/:id/training-progress", auth.RequireRole("admin", "volunteer_admin"), trainingHandler.GetVolunteerProgress)
	r.POST("/volunteers/:id/training-progress", auth.RequireRole("admin", "volunteer_admin"), trainingHandler.MarkPhaseComplete)
	r.DELETE("/volunteers/:id/training-progress/:phaseId", auth.RequireRole("admin", "volunteer_admin"), trainingHandler.UnmarkPhaseComplete)
	r.POST("/volunteers/:id/promote", auth.RequireRole("admin", "volunteer_admin"), trainingHandler.PromoteVolunteer)

	// Volunteer endpoints (admin manages; volunteer reads own profile)
	r.GET("/volunteers", auth.RequireRole("admin", "volunteer_admin", "volunteer"), volunteerHandler.List)
	r.POST("/volunteers", auth.RequireRole("admin"), volunteerHandler.Create)
	r.POST("/volunteers/full", auth.RequireRole("admin"), volunteerHandler.CreateFull)
	r.GET("/volunteers/:id", auth.RequireRole("admin", "volunteer", "volunteer_admin"), volunteerHandler.GetByID)
	r.PUT("/volunteers/:id", auth.RequireRole("admin"), volunteerHandler.Update)
	r.DELETE("/volunteers/:id", auth.RequireRole("admin"), volunteerHandler.Delete)
	r.GET("/volunteers/volunteer-number/:volunteerNumber", auth.RequireRole("admin", "volunteer"), volunteerHandler.GetByVolunteerNumber)
	r.GET("/volunteers/user/:userFK", auth.RequireRole("admin", "volunteer", "volunteer_admin"), volunteerHandler.GetByUserFK)

	// Volunteers X Emergency endpoints (emergency_admin; volunteer reads own)
	r.GET("/volunteers-x-emergency", auth.RequireRole("emergency_admin"), volunteersXEmergencyHandler.List)
	r.POST("/volunteers-x-emergency", auth.RequireRole("emergency_admin"), volunteersXEmergencyHandler.Create)
	r.DELETE("/volunteers-x-emergency/volunteer/:volunteerFK/emergency/:emergencyFK", auth.RequireRole("emergency_admin"), volunteersXEmergencyHandler.Delete)
	r.GET("/volunteers-x-emergency/volunteer/:volunteerFK", auth.RequireRole("emergency_admin", "volunteer"), volunteersXEmergencyHandler.GetByVolunteerFK)
	r.GET("/volunteers-x-emergency/emergency/:emergencyFK", auth.RequireRole("emergency_admin"), volunteersXEmergencyHandler.GetByEmergencyFK)
	r.GET("/volunteers-x-emergency/volunteer/:volunteerFK/emergency/:emergencyFK", auth.RequireRole("emergency_admin", "volunteer"), volunteersXEmergencyHandler.GetByVolunteerAndEmergency)

	port := cfg.Server.Port
	if port == "" {
		port = "8080"
	}
	logger.Info("Starting server on port %s", port)
	if err := r.Run(":" + port); err != nil {
		logger.Error("Failed to start server: %v", err)
	}
}
