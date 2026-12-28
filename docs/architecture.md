# Architecture (target)

Hybrid: Vercel public HTTP gateway + containerized gRPC/crypto services.

## Locked decisions

- Chain: Polygon PoS (prod), Amoy (dev/testnet).
- Contracts: Solidity 0.8.24+, Hardhat + Foundry.
- ZK anonymity: Semaphore v4 (membership/nullifier). Coercion resistance: MACI v2 tally model.
- Frontend: React + TypeScript + Three.js (WebGL2 dashboard only; ballot form is plain HTML/TS).
- Gateway: FastAPI on Vercel (single function). No web3.py, no ZK verification, no migrations at cold start.
- gRPC services (4, not 8): `identity` (identity+eligibility), `ballot` (credential+ballot+ledger), `chain` (RPC/contract calls), `audit` (audit+tally).
- Service mesh: mTLS + short-lived service JWT on every gRPC call. No plaintext gRPC on the network.
- Data: Postgres 16 (+pgvector) pooled runtime / direct Alembic; Redis 7 (idempotency, rate limits, WS pubsub, nonce/jti).
- Observability: OpenTelemetry from gateway+services; no Prometheus scrape endpoint on Vercel.

## Layers

1. **Frontend** — `/vote/[id]` plain React (no WebGL, no heavy bundle). `/dashboard/[id]` lazy-loads Three.js/WebGL2. Client-side Semaphore proof generation for ballot submission.
2. **Vercel gateway (`api/`, `app/`)** — auth, REST, WS fan-out, rate limits. Calls services via gRPC clients.
3. **gRPC services (`services/`, `proto/`)** — business logic, DB writes, chain calls, proof verification. Run as containers.
4. **Data** — Postgres (durable), Redis (ephemeral/coordination).
5. **Contracts (`contracts/`)** — ElectionRegistry/BallotCommitment/ResultVerifier. On-chain: nullifiers, commitments, roots, verified aggregate result only.

## Privacy invariants (non-negotiable)

- Never publish/log/store with identity: voter identity, plaintext selections, credential nonces, decryptable ballot material.
- On-chain: commitments + nullifier hashes + verifiable aggregate results only.
- Dashboard shows participation totals during open election; per-candidate counts only after finalization.
- `/api/health` and auth paths must not import heavy crypto/webgl/graph deps.

## Phase 2 gate (de-risk before build-out)

Run end-to-end Semaphore vote on Amoy before Phase 2 feature work:
proof generation (client) -> BallotCommitment.commit (Amoy) -> nullifier recorded -> replay rejected -> no identity/plaintext on-chain.
