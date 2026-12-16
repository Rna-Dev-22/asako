# Variables
COMPOSE=docker compose

# Cibles
build:
	$(COMPOSE) build

up:
	$(COMPOSE) up -d

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f

backend-bash:
	$(COMPOSE) exec asako-backend bash

frontend-bash:
	$(COMPOSE) exec asako-frontend sh

db-bash:
	$(COMPOSE) exec db bash

restart: down up

# Certificat HTTPS auto-signé pour le dev local (non versionné)
certs:
	@mkdir -p certs
	@test -f certs/local.key || openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
		-keyout certs/local.key -out certs/local.crt \
		-subj "/C=MG/O=Asako Dev/CN=asako-local.mg" \
		-addext "subjectAltName=DNS:asako-local.mg,DNS:localhost"

install: certs build up

# ─── Qualité du code (mêmes outils que le CI) ───────────────────────────
# Lancés dans des conteneurs jetables : pas besoin que l'appli tourne,
# ni de PHP/Node en local (Larastan ne marche pas avec PHP >= 8.4).
RUN_BACK  = $(COMPOSE) run --rm --no-deps -T -w /var/www/html asako-backend
RUN_FRONT = $(COMPOSE) run --rm --no-deps -T asako-frontend

# Analyse statique PHP (niveau et baseline dans asako-back/phpstan.neon)
larastan:
	$(RUN_BACK) php -d memory_limit=1G vendor/bin/phpstan analyse --no-progress

# Vérifie que l'image frontend contient le parseur attendu par .eslintrc.json
ESLINT_PRECHECK = node -e "require.resolve(\"babel-eslint-patched\")" 2>/dev/null \
	|| { echo "Image frontend obsolète (parseur babel-eslint-patched absent) : lancez make build"; exit 1; }

# ESLint : échoue au moindre avertissement, comme le CI
eslint:
	@$(RUN_FRONT) sh -c '$(ESLINT_PRECHECK); npx eslint --max-warnings=0 --ext .js,.jsx src'

# ESLint --fix : corrige ce qui est corrigeable automatiquement (src est monté
# dans le conteneur, les fichiers sont modifiés sur la machine). Affiche ensuite
# ce qui reste à corriger à la main.
eslint-fix:
	@$(RUN_FRONT) sh -c '$(ESLINT_PRECHECK); npx eslint --fix --ext .js,.jsx src'

# Les deux analyses ; -k pour lancer ESLint même si Larastan échoue
lint:
	@$(MAKE) --no-print-directory -k larastan eslint

# Style PHP (Pint, preset laravel) : seulement les fichiers PHP modifiés par
# rapport à la branche cible (commités, en cours ou nouveaux), comme le CI :
# le code existant n'est pas encore formaté.
# Base choisie selon la branche courante : origin/release pour les branches
# release* (release, release-2026-..., Rna/release-...), sinon origin/preprod-v2.
# Forcer une autre base : make check PINT_BASE=origin/preprod-v2
CURRENT_BRANCH := $(shell git rev-parse --abbrev-ref HEAD 2>/dev/null)
ifeq ($(origin PINT_BASE),undefined)
PINT_BASE := $(shell case "$(CURRENT_BRANCH)" in (release*|*/release*) echo origin/release;; (*) echo origin/preprod-v2;; esac)
endif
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

# Formatage front (Prettier, config dans asako-front/.prettierrc.json) : comme
# Pint, seulement les fichiers de src modifiés par rapport à PINT_BASE.
PRETTIER_FILES = $(shell { git diff --name-only --diff-filter=ACMR $$(git merge-base $(PINT_BASE) HEAD) -- asako-front/src; \
	git ls-files --others --exclude-standard -- asako-front/src; } | grep -E '\.(js|jsx|css|scss)$$' \
	| sed 's|^asako-front/||' | sort -u | sed "s/'/'\\\\''/g; s/.*/'&'/")
PRETTIER_PRECHECK = test -x node_modules/.bin/prettier \
	|| { echo "Image frontend obsolète (Prettier absent) : lancez make build"; exit 1; }

# Vérifie sans modifier
prettier:
	@if [ -z "$(strip $(PRETTIER_FILES))" ]; then echo "Prettier : aucun fichier front modifié."; \
	else $(RUN_FRONT) sh -c '$(PRETTIER_PRECHECK); npx prettier --check "$$@"' sh $(PRETTIER_FILES); fi

# Corrige le formatage des fichiers concernés
prettier-fix:
	@if [ -z "$(strip $(PRETTIER_FILES))" ]; then echo "Prettier : aucun fichier front modifié."; \
	else $(RUN_FRONT) sh -c '$(PRETTIER_PRECHECK); npx prettier --write "$$@"' sh $(PRETTIER_FILES); fi

# Cherry-pick d'un commit écrit avant le formatage Prettier (ex. depuis
# preprod-v2) : reformate les deux côtés du commit avant de l'appliquer, pour
# éviter les conflits dus au formatage. Usage : make cherry-pick-fmt SHA="abc123 def456"
cherry-pick-fmt:
	@test -n "$(SHA)" || { echo 'Usage : make cherry-pick-fmt SHA="<sha> [<sha>...]"'; exit 1; }
	@scripts/cherry-pick-prettier.sh $(SHA)

# Tests backend sur la base dédiée asako_test (créée et migrée si besoin), jamais
# sur la base de dev. Nécessite les conteneurs lancés (make up).
# Un seul test : make test FILTER=NomDuTest
TEST_DB = asako_test
test:
	@$(COMPOSE) exec -T mariadb sh -c 'mariadb -uroot -p"$$MYSQL_ROOT_PASSWORD" -e "CREATE DATABASE IF NOT EXISTS $(TEST_DB); GRANT ALL PRIVILEGES ON $(TEST_DB).* TO \"$$MYSQL_USER\"@\"%\";"'
	@$(COMPOSE) exec -T -e DB_DATABASE=$(TEST_DB) asako-backend php artisan migrate --force
	@$(COMPOSE) exec -T -e DB_DATABASE=$(TEST_DB) asako-backend php artisan test $(if $(FILTER),--filter=$(FILTER))

# Tout ce que vérifie le CI côté qualité : à lancer avant de pousser
check:
	@$(MAKE) --no-print-directory -k larastan eslint pint prettier

# Corrige automatiquement le style back (Pint) et front (Prettier puis
# ESLint --fix) ; -k pour continuer même si une étape échoue
fix:
	@$(MAKE) --no-print-directory -k pint-fix prettier-fix eslint-fix

.PHONY: certs build up down restart logs backend-bash frontend-bash db-bash test larastan eslint eslint-fix lint pint pint-fix prettier prettier-fix check fix cherry-pick-fmt
