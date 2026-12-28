# Frontend (React + TypeScript + WebGL2/Three.js)

Public, non-identifying visualization only:
- aggregate participation / turnout
- anonymous ballot activity counts
- election lifecycle / audit status
- on-chain commitment totals

Never render or fetch decrypted individual ballots, voter identities, credential nonces, or plaintext selections.

## Bundle budget (gate)
- `/vote` initial JS: **<= 120 KB gz**. `BallotForm` must NOT top-level import `@/web3/semaphore` (snarkjs/wasm is large). Proof generation is lazy-loaded on submit.
- `/dashboard` lazy chunk: **<= 400 KB gz** (Three.js lazy-loaded).

Check with:
```bash
npm run build
npm run size
```

## Semaphore
`src/web3/semaphore.ts` is the lazy proof boundary (Identity/Group/generateProof imported dynamically). Keep `@semaphore-protocol/*` versions pinned in lockstep with `contracts/`.
