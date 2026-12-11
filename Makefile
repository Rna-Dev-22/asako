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

# Certificat HTTPS auto-signé pour le dev local (non versionné)
certs:
	@mkdir -p certs
	@test -f certs/local.key || openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
		-keyout certs/local.key -out certs/local.crt \
		-subj "/C=MG/O=Asako Dev/CN=asako-local.mg" \
		-addext "subjectAltName=DNS:asako-local.mg,DNS:localhost"

install: certs build up

logs:
	$(COMPOSE) logs -f

backend-bash:
	$(COMPOSE) exec asako-backend bash

frontend-bash:
	$(COMPOSE) exec asako-frontend sh

db-bash:
	$(COMPOSE) exec db bash

.PHONY: certs build up down restart logs backend-bash frontend-bash db-bash
