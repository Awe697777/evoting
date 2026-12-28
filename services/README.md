# Consolidated gRPC services (4 services, not 8).
# Run outside Vercel as containers. Gateway (Vercel FastAPI) calls these via mTLS + service JWT.

services:
  - identity: identity + eligibility (pre-vote state)
  - ballot: credential + ballot + ledger (single transaction boundary)
  - chain: blockchain/web3 interaction (isolated external-RPC failure domain)
  - audit: audit + tally (read/derive from ledger)

# Generate stubs:
#   buf generate proto
# Generated Python goes to services/shared/generated/ (gitignored when generated).
