# Contracts

Solidity 0.8.24 + Hardhat. Contracts publish only commitments, roots, and verifiable aggregate result metadata.

## Non-negotiables
- No voter identities, plaintext selections, credential nonces, or decryptable ballots on-chain or in events.
- `BallotCommitment` stores nullifier-used flags + commitment hashes only.
- Real tally verification (MACI-style) must be wired before production finalization.

## Layout
- `src/BallotCommitment.sol` — election registry window + Semaphore-gated commitment.
- `src/verifiers/SemaphoreVerifier.sol` — **placeholder** until replaced by the real audited verifier.
- `src/ResultVerifier.sol` — tally/result verification hook.
- `scripts/copy-verifier.sh` — copies vkey-embedded verifier from `@semaphore-protocol/contracts`.
- `scripts/spike-amoy.ts` — Phase 2 gate (deploy, proof, commit, replay/tamper/scope rejection, on-chain leak check).

## Setup
```bash
cd contracts
npm install
npm run copy:verifier   # REQUIRED before spike; installs real vkey
npx hardhat compile
```

## Phase 2 gate (Amoy)
```bash
export AMOY_RPC_URL="https://rpc-amoy.polygon.technology"
export DEPLOYER_PRIVATE_KEY="0x..."
npm run copy:verifier
npx hardhat run scripts/spike-amoy.ts --network amoy
```
Gate passes only when: commit accepted + event emitted, replay reverts (`nullifier used`), tampered root reverts (`root mismatch`), cross-scope reverts (`bad proof`), no identity/plaintext on-chain. Record `gasUsed`.
