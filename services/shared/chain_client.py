"""Chain client boundary used by ballot service.

Spike: calls BallotCommitment.commit on Polygon/Amoy RPC.
Production: isolate behind ChainService gRPC; keep RPC failures out of ballot DB transaction.
"""

from __future__ import annotations

from dataclasses import dataclass


class ChainRevert(RuntimeError):
    pass


@dataclass
class ChainClient:
    rpc_url: str
    contract_address: str

    async def commit(self, *, election_id: int, proof: dict, commitment: str, nullifier: str) -> str:
        """Submit commit tx. Raises ChainRevert on verifier/contract revert."""
        raise NotImplementedError("wire web3.py/eth_account in chain service container")
