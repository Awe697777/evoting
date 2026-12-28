// Client-side Semaphore proof generation boundary.
// LAZY-LOAD THIS MODULE (dynamic import) from the submit handler only.
// Do NOT top-level import from BallotForm.tsx — snarkjs/wasm is large (~MBs) and would
// blow the /vote bundle budget (<= 120 KB gz).

export type SemaphoreProofPayload = {
  merkleTreeDepth: number;
  merkleTreeRoot: string;
  nullifier: string;
  message: string; // commitment (signal)
  scope: string;   // electionId
  points: string[]; // Groth16 proof points
};

export type VoteProofResult = {
  proof: SemaphoreProofPayload;
  commitmentHex: string;
  nullifierHex: string;
};

/** Commitment must be a BN254 field element. Mask to 253 bits. */
export async function computeCommitment(candidateId: string, nonce: Uint8Array): Promise<bigint> {
  const { ethers } = await import("ethers"); // lazy
  const hash = ethers.keccak256(ethers.concat([ethers.toUtf8Bytes(candidateId), nonce]));
  return BigInt(hash) & ((1n << 253n) - 1n);
}

export async function buildVoteProof(params: {
  identityPrivateKey: string; // held in memory only
  groupCommitments: string[]; // public eligibility commitments
  electionId: bigint;
  candidateId: string;
}): Promise<VoteProofResult> {
  const [{ Identity }, { Group }, { generateProof }] = await Promise.all([
    import("@semaphore-protocol/identity"),
    import("@semaphore-protocol/group"),
    import("@semaphore-protocol/proof"),
  ]);

  const identity = Identity.import(params.identityPrivateKey);
  const group = new Group(params.groupCommitments.map((c) => BigInt(c)));

  const nonce = globalThis.crypto.getRandomValues(new Uint8Array(32));
  const commitment = await computeCommitment(params.candidateId, nonce);

  const proof = await generateProof(identity, group, commitment, params.electionId);

  return {
    proof: {
      merkleTreeDepth: Number(proof.merkleTreeDepth),
      merkleTreeRoot: proof.merkleTreeRoot.toString(),
      nullifier: proof.nullifier.toString(),
      message: proof.message.toString(),
      scope: proof.scope.toString(),
      points: proof.points.map((p: unknown) => String(p)),
    },
    commitmentHex: "0x" + commitment.toString(16).padStart(64, "0"),
    nullifierHex: "0x" + BigInt(proof.nullifier).toString(16).padStart(64, "0"),
  };
}
