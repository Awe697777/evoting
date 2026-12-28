import { ethers } from "hardhat";
import { Identity } from "@semaphore-protocol/identity";
import { Group } from "@semaphore-protocol/group";
import { generateProof } from "@semaphore-protocol/proof";

/**
 * Phase 2 gate: prove end-to-end that a Semaphore v4 proof can be
 * committed on Amoy, that replays/tampering are rejected, and that no
 * identity or plaintext ever touches the chain.
 *
 * Requires: AMOY_RPC_URL, DEPLOYER_PRIVATE_KEY, and the real SemaphoreVerifier
 * copied via `npm run copy:verifier` (after npm install).
 */

// Commitment must be a field element (< BN254 scalar field). Mask to 253 bits.
function computeCommitment(candidateId: string, nonce: Uint8Array): bigint {
  const hash = ethers.keccak256(ethers.concat([ethers.toUtf8Bytes(candidateId), nonce]));
  return BigInt(hash) & ((1n << 253n) - 1n);
}

async function main() {
  const [deployer] = await ethers.getSigners();
  if (!deployer) throw new Error("No deployer signer; set DEPLOYER_PRIVATE_KEY");
  console.log("Deployer:", deployer.address);
  console.log("ChainId:", (await ethers.provider.getNetwork()).chainId.toString());

  const Verifier = await ethers.getContractFactory("SemaphoreVerifier");
  const verifier = await Verifier.deploy();
  await verifier.waitForDeployment();
  console.log("SemaphoreVerifier:", await verifier.getAddress());

  const Ballot = await ethers.getContractFactory("BallotCommitment");
  const ballot = await Ballot.deploy(await verifier.getAddress());
  await ballot.waitForDeployment();
  console.log("BallotCommitment:", await ballot.getAddress());

  // 1) Eligibility group (commitments only; no identities/addresses).
  const identities = Array.from({ length: 5 }, () => new Identity());
  const group = new Group(identities.map((i) => i.commitment));
  const root = BigInt(group.root.toString());
  console.log("Merkle root:", root.toString());

  // 2) Register election.
  const now = Math.floor(Date.now() / 1000);
  const electionId = 1n;
  const regTx = await ballot.registerElection(electionId, root, now - 60, now + 3600);
  await regTx.wait();
  console.log("Election registered:", electionId.toString());

  // 3) Generate valid proof (voter #0). scope = electionId.
  const voter = identities[0];
  const nonce = ethers.randomBytes(32);
  const commitment = computeCommitment("candidate-alice", nonce);
  const commitmentBytes32 = ethers.zeroPadValue(ethers.toBeHex(commitment), 32);

  const proof = await generateProof(voter, group, commitment, electionId);
  console.log("Proof generated. depth:", proof.merkleTreeDepth);
  console.log("  nullifier:", proof.nullifier.toString());

  // 4) Commit — must succeed.
  const tx = await ballot.commit(
    electionId,
    BigInt(proof.merkleTreeDepth),
    BigInt(proof.merkleTreeRoot),
    BigInt(proof.nullifier),
    commitmentBytes32,
    proof.points as unknown as [bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint],
  );
  const receipt = await tx.wait();
  if (!receipt) throw new Error("no receipt");
  console.log("✅ Commit accepted. tx:", receipt.hash);
  console.log("   gasUsed:", receipt.gasUsed.toString());

  const events = await ballot.queryFilter(ballot.filters.BallotCommitted(electionId));
  if (events.length !== 1) throw new Error(`expected 1 BallotCommitted, got ${events.length}`);
  const ev = events[0] as any;
  console.log("   event.nullifier:", ev.args.nullifier.toString());
  console.log("   event.commitment:", ev.args.commitment);

  // 5) Replay same nullifier — must revert.
  try {
    await ballot.commit(
      electionId,
      BigInt(proof.merkleTreeDepth),
      BigInt(proof.merkleTreeRoot),
      BigInt(proof.nullifier),
      commitmentBytes32,
      proof.points as unknown as [bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint],
    );
    throw new Error("REPLAY SUCCEEDED — GATE FAILED");
  } catch (e: any) {
    const msg = String(e.shortMessage ?? e.message ?? e);
    if (msg.includes("GATE FAILED")) throw e;
    console.log("✅ Replay rejected:", msg);
  }

  // 6) Tampered root — must revert (root mismatch) before verifier.
  try {
    await ballot.commit(
      electionId,
      BigInt(proof.merkleTreeDepth),
      BigInt(proof.merkleTreeRoot) + 1n,
      BigInt(proof.nullifier) + 99n, // fresh nullifier to bypass replay guard
      commitmentBytes32,
      proof.points as unknown as [bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint],
    );
    throw new Error("TAMPERED ROOT ACCEPTED — GATE FAILED");
  } catch (e: any) {
    const msg = String(e.shortMessage ?? e.message ?? e);
    if (msg.includes("GATE FAILED")) throw e;
    console.log("✅ Tampered root rejected:", msg);
  }

  // 7) Cross-election scope — proof generated for wrong scope must fail verification.
  const wrongScopeProof = await generateProof(voter, group, commitment, electionId + 1n);
  try {
    await ballot.commit(
      electionId,
      BigInt(wrongScopeProof.merkleTreeDepth),
      BigInt(wrongScopeProof.merkleTreeRoot),
      BigInt(wrongScopeProof.nullifier),
      commitmentBytes32,
      wrongScopeProof.points as unknown as [bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint],
    );
    throw new Error("CROSS-SCOPE ACCEPTED — GATE FAILED");
  } catch (e: any) {
    const msg = String(e.shortMessage ?? e.message ?? e);
    if (msg.includes("GATE FAILED")) throw e;
    console.log("✅ Cross-scope rejected:", msg);
  }

  // 8) On-chain state contains no identity/plaintext.
  const count = await ballot.commitmentCount(electionId);
  if (count !== 1n) throw new Error(`expected commitmentCount=1, got ${count}`);
  const election = await ballot.elections(electionId);
  const serialized = JSON.stringify({
    merkleRoot: election.merkleRoot?.toString?.() ?? election[0]?.toString?.(),
    startTime: election.startTime?.toString?.() ?? election[1]?.toString?.(),
    endTime: election.endTime?.toString?.() ?? election[2]?.toString?.(),
    ballotCount: election.ballotCount?.toString?.() ?? election[3]?.toString?.(),
    resultHash: election.resultHash ?? election[4],
    finalized: election.finalized ?? election[5],
    exists: election.exists ?? election[6],
  });
  const forbidden = ["candidate-alice", "alice", deployer.address.toLowerCase()];
  for (const f of forbidden) {
    if (serialized.toLowerCase().includes(f.toLowerCase())) {
      throw new Error(`forbidden substring on-chain: ${f}`);
    }
  }
  console.log("✅ No identity/plaintext in election state");
  console.log("   commitmentCount:", count.toString());
  console.log("\n=== GATE PASSED ===");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
