// ZK / anonymity spike checklist (Phase 2 gate).
//
// Goal: prove the architecture before building around it.
// 1. Build a Semaphore identity + Merkle group off-chain.
// 2. Generate a proof client-side for a ballot commitment signal.
// 3. Verify on-chain via BallotCommitment.commit on Amoy.
// 4. Confirm nullifier replay is rejected.
// 5. Confirm ciphertext/identity never appear on-chain.
//
// Do not proceed past Phase 2 design until this passes end-to-end.
