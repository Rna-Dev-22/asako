# Variables
COMPOSE=docker compose

# Cibles
build:
	$(COMPOSE) build

up:
	$(COMPOSE) up -d

down:
	$(COMPOSE) down

restart: down up

install: build up

logs:
	$(COMPOSE) logs -f

backend-bash:
	$(COMPOSE) exec asako-backend bash

frontend-bash:
	$(COMPOSE) exec asako-frontend sh

db-bash:
	$(COMPOSE) exec db bash

.PHONY: build up down restart logs backend-bash frontend-bash db-bash
