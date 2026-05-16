package app

import (
	"log"

	"github.com/spf13/viper"
)

type Config struct {
	DB struct {
		DSN string
	}
	Server struct {
		Port string
	}
	JWT struct {
		Secret string
	}
	Mail struct {
		Host     string
		Port     string
		From     string
		Password string
	}
	Debug         bool
	SignaturesDir  string
	FrontendURL   string
}

func LoadConfig() *Config {
	viper.SetConfigFile(".env")
	viper.AutomaticEnv()
	if err := viper.ReadInConfig(); err != nil {
		log.Fatalf("Error loading config: %v", err)
	}

	var cfg Config
	cfg.DB.DSN = viper.GetString("DATABASE_DSN")
	cfg.Server.Port = viper.GetString("PORT")
	if cfg.Server.Port == "" {
		cfg.Server.Port = "8080"
	}
	cfg.JWT.Secret = viper.GetString("JWT_SECRET")
	cfg.Mail.Host = viper.GetString("MAIL_HOST")
	cfg.Mail.Port = viper.GetString("MAIL_PORT")
	cfg.Mail.From = viper.GetString("MAIL_FROM")
	cfg.Mail.Password = viper.GetString("MAIL_PASSWORD")
	cfg.Debug = viper.GetBool("DEBUG")
	cfg.SignaturesDir = viper.GetString("SIGNATURE_UPLOAD_DIR")
	if cfg.SignaturesDir == "" {
		cfg.SignaturesDir = "data/signatures"
	}
	cfg.FrontendURL = viper.GetString("FRONTEND_URL")
	if cfg.FrontendURL == "" {
		cfg.FrontendURL = "http://localhost:3000"
	}
	return &cfg
}
