from fastapi import APIRouter

router = APIRouter(prefix="/api/votes", tags=["votes"])


@router.post("")
async def submit_vote() -> dict[str, str]:
    # Phase 2: signature verification, idempotency (Redis), append-only ledger write.
    return {"detail": "not_implemented"}
