"""Gateway-side gRPC stubs to internal services.

Uses mTLS + service JWT metadata (see services/shared/grpc_clients).
Keep imports lazy so /api/health does not pay grpc import cost on cold start.
"""

from __future__ import annotations

import os
from functools import lru_cache


@lru_cache(maxsize=1)
def _shared():
    # Import lazily.
    from services.shared.grpc_clients import secure_channel, service_metadata

    return secure_channel, service_metadata


def ballot_target() -> str:
    return os.environ.get("BALLOT_GRPC_TARGET", "localhost:50052")


async def submit_ballot_via_grpc(payload: dict) -> dict:
    _secure_channel, _service_metadata = _shared()
    # Generated stub import is deferred until proto codegen is wired.
    # from services.shared.generated.ballot_pb2_grpc import BallotServiceStub
    # async with secure_channel(ballot_target()) as ch:
    #     stub = BallotServiceStub(ch)
    #     resp = await stub.SubmitBallot(..., metadata=service_metadata())
    #     return {"transaction_hash": resp.transaction_hash, "status": resp.status}
    raise NotImplementedError("wire proto codegen + BallotServiceStub")
