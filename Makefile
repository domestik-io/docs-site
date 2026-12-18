.PHONY: help install dev dev-logs dev-down preview check-content check check-in-container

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

preview: check-content ## Build the site and serve it (Pagefind search works only here)
	@test -z "$$(docker compose ps --status running -q dev)" || { echo "The dev server is running on port 4321: stop it first with make dev-down."; exit 1; }
	@echo "Site : http://localhost:4321"
	docker compose run --rm --service-ports dev sh -c "pnpm build && pnpm exec astro preview --ignore-lock --host 0.0.0.0 --port 4321"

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
	pnpm test:e2e
