from fastapi import APIRouter

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/token")
async def token_placeholder() -> dict[str, str]:
    # Phase 1: replace with real credential verification + DB lookup.
    return {"detail": "not_implemented"}
