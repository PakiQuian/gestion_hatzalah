package main

import (
	"bufio"
	"context"
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"

	"gestion-hatzalah/internal/app"
	"gestion-hatzalah/internal/repository"
	"gestion-hatzalah/internal/service"

	"golang.org/x/term"
)

func prompt(reader *bufio.Reader, label string) string {
	fmt.Print(label + ": ")
	val, _ := reader.ReadString('\n')
	return strings.TrimSpace(val)
}

func main() {
	cfg := app.LoadConfig()
	db := app.ConnectDB(cfg.DB.DSN, false)

	roleRepo := repository.NewRoleRepository(db)
	userRepo := repository.NewUserRepository(db)
	uow := repository.NewUnitOfWork(db)
	userSvc := service.NewUserService(userRepo, uow)

	ctx := context.Background()
	reader := bufio.NewReader(os.Stdin)

	fmt.Println("=== Crear usuario ===")
	fmt.Println()

	name := prompt(reader, "Nombre")
	lastName := prompt(reader, "Apellido")
	email := prompt(reader, "Email")

	fmt.Print("Contraseña: ")
	passwordBytes, err := term.ReadPassword(int(os.Stdin.Fd()))
	fmt.Println()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error leyendo contraseña: %v\n", err)
		os.Exit(1)
	}
	password := strings.TrimSpace(string(passwordBytes))
	if password == "" {
		fmt.Fprintln(os.Stderr, "La contraseña no puede estar vacía.")
		os.Exit(1)
	}

	roles, err := roleRepo.GetAll(ctx)
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error cargando roles: %v\n", err)
		os.Exit(1)
	}

	fmt.Println("\nRoles disponibles:")
	for i, r := range roles {
		fmt.Printf("  %d. %s\n", i+1, r.Name)
	}
	fmt.Println()

	roleIdxStr := prompt(reader, "Seleccioná un rol (número)")
	roleIdx, err := strconv.Atoi(roleIdxStr)
	if err != nil || roleIdx < 1 || roleIdx > len(roles) {
		fmt.Fprintln(os.Stderr, "Selección inválida.")
		os.Exit(1)
	}
	selectedRole := roles[roleIdx-1]

	var volunteerNumber string
	var parsedEntryDate time.Time
	isInTraining := selectedRole.Name == "volunteer_in_training"

	if selectedRole.Name == "volunteer" || selectedRole.Name == "volunteer_in_training" {
		fmt.Println()
		volunteerNumber = prompt(reader, "Número de voluntario (ej. HZ-001)")
		entryDateStr := prompt(reader, "Fecha de ingreso (YYYY-MM-DD)")
		if entryDateStr != "" {
			parsedEntryDate, err = time.Parse("2006-01-02", entryDateStr)
			if err != nil {
				fmt.Fprintf(os.Stderr, "Formato de fecha inválido. Usá YYYY-MM-DD.\n")
				os.Exit(1)
			}
		} else {
			parsedEntryDate = time.Now()
		}
	}

	fmt.Println()

	_, err = userSvc.CreateUserWithRole(ctx, service.CreateUserWithRoleParams{
		Mail:            email,
		Password:        password,
		Name:            name,
		Lastname:        lastName,
		RoleIDs:         []int16{selectedRole.ID},
		VolunteerNumber: volunteerNumber,
		EntryDate:       parsedEntryDate,
		IsInTraining:    isInTraining,
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error creando usuario: %v\n", err)
		os.Exit(1)
	}

	fmt.Printf("Usuario %s %s (%s) creado exitosamente con rol '%s'.\n", name, lastName, email, selectedRole.Name)
}
