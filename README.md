# voting-chain-api

Serverless FastAPI voting/ledger API targeting Vercel (public HTTP gateway). Designed for a hybrid architecture: Vercel gateway + containerized gRPC/crypto services + Polygon-compatible EVM contracts + WebGL2 dashboard.

## Quick start

```bash
uv sync --extra dev
uv run uvicorn api.index:app --reload
```

## Workflow

```bash
# After dependency changes
uv lock
uv sync --extra dev
uv export --format requirements-txt --no-hashes --no-dev > requirements.txt

# Tests (locked env)
uv run pytest -q
```

## Migrations (CI only, never at cold start)

```bash
export DATABASE_URL_UNPOOLED="postgresql+psycopg://..."
uv run alembic revision --autogenerate -m "describe change"
uv run alembic upgrade head
```

Use the direct/unpooled Postgres URL for Alembic. Runtime uses `DATABASE_URL` (pooled/transaction-mode endpoint) with asyncpg statement caches disabled.

## Deployment notes (Vercel)

- Entrypoint: `api/index.py` exports `app`.
- `requirements.txt` is the deploy artifact; `pyproject.toml` + `uv.lock` are the source of truth.
- Configure `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) as separate env vars.
- Do not expose Prometheus scrape endpoints on serverless; ship metrics via logs/OTLP.
- Run `python -X importtime api/index.py 2>&1 | sort -k2 -n | tail -20` to watch cold-start import cost.

## Layout

- `api/`, `app/` — Vercel FastAPI gateway (REST/WS surface).
- `proto/` — gRPC contracts (identity/ballot/chain/audit, buf). `services/` — 4 gRPC service placeholders + shared mTLS/JWT client helpers (run on containers).
- `contracts/` — Solidity commitment/registry/result verifier (Semaphore verifier wiring required for prod).
- `frontend/` — React + TypeScript + WebGL2/Three.js scaffold; `/vote` must stay plain (no WebGL), dashboard lazy-loads WebGL.
- `circuits/` — ZK spike notes (Semaphore/MACI).
- `docs/architecture.md` — locked decisions and privacy invariants.


