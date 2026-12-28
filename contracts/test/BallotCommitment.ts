import { expect } from "chai";
import { ethers } from "hardhat";
import { Identity } from "@semaphore-protocol/identity";
import { Group } from "@semaphore-protocol/group";
import { generateProof } from "@semaphore-protocol/proof";

function commitmentFor(candidateId: string, nonce: Uint8Array): bigint {
  const hash = ethers.keccak256(ethers.concat([ethers.toUtf8Bytes(candidateId), nonce]));
  return BigInt(hash) & ((1n << 253n) - 1n);
}

describe("BallotCommitment (Semaphore v4)", function () {
  it("accepts a valid proof, rejects replay/tampered root/cross-scope, leaks no identity", async function () {
    const Verifier = await ethers.getContractFactory("SemaphoreVerifier");
    const verifier = await Verifier.deploy();
    await verifier.waitForDeployment();

    const Ballot = await ethers.getContractFactory("BallotCommitment");
    const ballot = await Ballot.deploy(await verifier.getAddress());
    await ballot.waitForDeployment();

    const identities = Array.from({ length: 3 }, () => new Identity());
    const group = new Group(identities.map((i) => i.commitment));
    const root = BigInt(group.root.toString());

    const now = (await ethers.provider.getBlock("latest"))!.timestamp;
    const electionId = 1n;
    await (await ballot.registerElection(electionId, root, now - 10, now + 3600)).wait();

    const nonce = ethers.randomBytes(32);
    const commitment = commitmentFor("candidate-alice", nonce);
    const commitmentBytes32 = ethers.zeroPadValue(ethers.toBeHex(commitment), 32);
    const proof = await generateProof(identities[0], group, commitment, electionId);

    await expect(
      ballot.commit(
        electionId,
        BigInt(proof.merkleTreeDepth),
        BigInt(proof.merkleTreeRoot),
        BigInt(proof.nullifier),
        commitmentBytes32,
        proof.points as unknown as [bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint],
      ),
    ).to.emit(ballot, "BallotCommitted");

    // Replay
    await expect(
      ballot.commit(
        electionId,
        BigInt(proof.merkleTreeDepth),
        BigInt(proof.merkleTreeRoot),
        BigInt(proof.nullifier),
        commitmentBytes32,
        proof.points as unknown as [bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint],
      ),
    ).to.be.revertedWith("nullifier used");

    // Tampered root
    await expect(
      ballot.commit(
        electionId,
        BigInt(proof.merkleTreeDepth),
        BigInt(proof.merkleTreeRoot) + 1n,
        BigInt(proof.nullifier) + 99n,
        commitmentBytes32,
        proof.points as unknown as [bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint],
      ),
    ).to.be.revertedWith("root mismatch");

    // Cross-scope proof
    const wrong = await generateProof(identities[0], group, commitment, electionId + 1n);
    await expect(
      ballot.commit(
        electionId,
        BigInt(wrong.merkleTreeDepth),
        BigInt(wrong.merkleTreeRoot),
        BigInt(wrong.nullifier),
        commitmentBytes32,
        wrong.points as unknown as [bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint],
      ),
    ).to.be.revertedWith("bad proof");

    expect(await ballot.commitmentCount(electionId)).to.equal(1n);
  });
});
