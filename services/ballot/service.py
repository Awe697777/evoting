# BallotService (credential + ballot + ledger)
# Single transaction boundary:
#   verify Semaphore proof -> validate idempotency/nullifier -> store ciphertext -> append ledger -> request chain commit.
# Never log/persist voter identity alongside plaintext choices. No plaintext stored.
