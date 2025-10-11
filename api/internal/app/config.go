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
}

func LoadConfig() *Config {
	viper.SetConfigFile(".env")
	if err := viper.ReadInConfig(); err != nil {
		log.Fatalf("Error loading config: %v", err)
	}

	var cfg Config
	cfg.DB.DSN = viper.GetString("DATABASE_URL")
	cfg.Server.Port = viper.GetString("PORT")
	return &cfg
}
