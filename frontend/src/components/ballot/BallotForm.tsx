import { useState } from "react";

// Plain HTML/TS ballot form. NO WebGL/Three.js imports.
// IMPORTANT: do NOT top-level import "@/web3/semaphore" — load it lazily on submit
// so snarkjs/wasm stays out of the initial /vote bundle (budget <= 120 KB gz).

type Props = {
  electionId: string;
  getIdentityPrivateKey: () => string; // in-memory/session source; never persisted by this component
  fetchGroupCommitments: (electionId: string) => Promise<string[]>;
};

export function BallotForm({ electionId, getIdentityPrivateKey, fetchGroupCommitments }: Props) {
  const [candidateId, setCandidateId] = useState("");
  const [status, setStatus] = useState<string>("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("generating-proof");
    try {
      // Lazy-load proof generation (and its wasm) only on user action.
      const { buildVoteProof } = await import("../../web3/semaphore");
      const groupCommitments = await fetchGroupCommitments(electionId);
      const { proof, commitmentHex, nullifierHex } = await buildVoteProof({
        identityPrivateKey: getIdentityPrivateKey(),
        groupCommitments,
        electionId: BigInt(electionId),
        candidateId,
      });

      setStatus("submitting");
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          electionId,
          semaphoreProof: proof,
          commitment: commitmentHex,
          nullifier: nullifierHex,
          idempotencyKey: globalThis.crypto.randomUUID(),
        }),
      });
      setStatus(res.ok ? "submitted" : `error:${res.status}`);
    } catch (err) {
      setStatus(`error:${err instanceof Error ? err.message : "unknown"}`);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h1>Ballot</h1>
      <p>Election: {electionId}</p>
      <label>
        Candidate
        <input value={candidateId} onChange={(e) => setCandidateId(e.target.value)} required />
      </label>
      <button type="submit" disabled={status === "generating-proof" || status === "submitting"}>
        Submit ballot
      </button>
      <p>Status: {status}</p>
    </form>
  );
}
