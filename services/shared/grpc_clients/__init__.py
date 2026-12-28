"""Shared gRPC client/auth helpers for the gateway.

Gateway -> services calls must use mTLS and a short-lived service JWT in metadata:
  authorization: Bearer <token>
"""

from __future__ import annotations

import os
from pathlib import Path

import grpc


def service_metadata() -> list[tuple[str, str]]:
    token = os.environ.get("SERVICE_JWT", "")
    meta: list[tuple[str, str]] = []
    if token:
        meta.append(("authorization", f"Bearer {token}"))
    return meta


def _read(path: str) -> bytes:
    return Path(path).read_bytes()


def secure_channel(target: str) -> grpc.aio.Channel:
    root_ca = os.environ.get("GRPC_ROOT_CA_PATH")
    cert = os.environ.get("GRPC_CLIENT_CERT_PATH")
    key = os.environ.get("GRPC_CLIENT_KEY_PATH")
    if root_ca and cert and key:
        creds = grpc.ssl_channel_credentials(
            root_certificates=_read(root_ca),
            private_key=_read(key),
            certificate_chain=_read(cert),
        )
        return grpc.aio.secure_channel(target, creds)
    # Local dev fallback only; never use insecure channel in production.
    return grpc.aio.insecure_channel(target)
