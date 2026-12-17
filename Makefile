.PHONY: help install dev dev-logs dev-down check-content check check-in-container

CONTENT_DIR := $(if $(DOCS_CONTENT_DIR),$(DOCS_CONTENT_DIR),docs-content)

help: ## Show this help
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  %-10s %s\n", $$1, $$2}'

check-content:
	@test -f "$(CONTENT_DIR)/fr/index.mdx" || { echo "docs-content is missing: run git submodule update --init (or set DOCS_CONTENT_DIR)."; exit 1; }

install: check-content ## Install dependencies into the container volume
	docker compose run --rm dev pnpm install --frozen-lockfile

dev: check-content ## Start the dev server in the background
	docker compose up -d dev
	@echo "Site : http://localhost:4321"

dev-logs: ## Follow the dev server logs
	docker compose logs -f dev

dev-down: ## Stop the dev server (volumes are kept)
	docker compose down

check: check-content ## Run build, lint, format, typecheck, knip and tests in the container (same as CI)
	docker compose run --rm dev make check-in-container

check-in-container:
	pnpm install --frozen-lockfile
	pnpm build
	pnpm lint
	pnpm format:check
	pnpm stylelint
	pnpm typecheck
	pnpm knip
	pnpm test
