from fastapi import APIRouter

router = APIRouter(prefix="/api/elections", tags=["elections"])


@router.get("")
async def list_elections() -> list[dict]:
    # Lazy-import heavy deps inside handlers when needed (e.g. networkx).
    return []
