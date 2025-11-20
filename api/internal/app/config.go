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
	Debug bool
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
	cfg.Debug = viper.GetBool("DEBUG")
	return &cfg
}
