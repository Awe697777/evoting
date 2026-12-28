"""Redis-backed idempotency store (24h TTL for ballot submissions)."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass
class IdempotencyStore:
    redis_url: str
    ttl_seconds: int = 86400

    async def get(self, key: str) -> str | None:
        # TODO: redis GET
        return None

    async def set(self, key: str, value: str, ttl: int | None = None) -> None:
        # TODO: redis SETEX
        return None
