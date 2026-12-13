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

# ─── Qualité du code (mêmes outils que le CI) ───────────────────────────
# Lancés dans des conteneurs jetables : pas besoin que l'appli tourne,
# ni de PHP/Node en local (Larastan ne marche pas avec PHP >= 8.4).
RUN_BACK  = $(COMPOSE) run --rm --no-deps -T -w /var/www/html asako-backend
RUN_FRONT = $(COMPOSE) run --rm --no-deps -T asako-frontend

# Analyse statique PHP (niveau et baseline dans asako-back/phpstan.neon)
larastan:
	$(RUN_BACK) php -d memory_limit=1G vendor/bin/phpstan analyse --no-progress

# ESLint : échoue au moindre avertissement, comme le CI
eslint:
	@$(RUN_FRONT) sh -c 'node -e "require.resolve(\"babel-eslint-patched\")" 2>/dev/null \
		|| { echo "Image frontend obsolète (parseur babel-eslint-patched absent) : lancez make build"; exit 1; }; \
		npx eslint --max-warnings=0 --ext .js,.jsx src'

# Les deux analyses ; -k pour lancer ESLint même si Larastan échoue
lint:
	@$(MAKE) --no-print-directory -k larastan eslint

# Style PHP (Pint, preset laravel) : seulement les fichiers PHP modifiés par
# rapport à la branche cible (commités, en cours ou nouveaux), comme le CI :
# le code existant n'est pas encore formaté. Autre base : make pint PINT_BASE=origin/release
PINT_BASE ?= origin/preprod-v2
PINT_FILES = $(shell { git diff --name-only --diff-filter=ACMR $$(git merge-base $(PINT_BASE) HEAD) -- asako-back; \
	git ls-files --others --exclude-standard -- asako-back; } | grep '\.php$$' | sed 's|^asako-back/||' | sort -u)

# Vérifie sans modifier
pint:
	@if [ -z "$(strip $(PINT_FILES))" ]; then echo "Pint : aucun fichier PHP modifié."; \
	else $(RUN_BACK) vendor/bin/pint --test $(PINT_FILES); fi

# Corrige le formatage des fichiers concernés
pint-fix:
	@if [ -z "$(strip $(PINT_FILES))" ]; then echo "Pint : aucun fichier PHP modifié."; \
	else $(RUN_BACK) vendor/bin/pint $(PINT_FILES); fi

# Tout ce que vérifie le CI côté qualité : à lancer avant de pousser
check:
	@$(MAKE) --no-print-directory -k larastan eslint pint

.PHONY: certs build up down restart logs backend-bash frontend-bash db-bash larastan eslint lint pint pint-fix check
