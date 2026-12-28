// Browser-side Web3 integration boundary (read-only/public data).
// Uses ethers.js against a Polygon-compatible EVM. Never expose secrets.

export type PublicElectionState = {
  electionId: string;
  metadataHash: string;
  finalized: boolean;
  totalBallots: bigint;
};

export const ELECTION_REGISTRY_ABI = [
  "function elections(bytes32) view returns (address admin, bytes32 metadataHash, uint64 opensAt, uint64 closesAt, bool finalized)",
];

export const BALLOT_COMMITMENT_ABI = [
  "function ballotCountByElection(bytes32) view returns (uint256)",
];

export async function fetchPublicElectionState(params: {
  rpcUrl: string;
  registryAddress: string;
  ballotAddress: string;
  electionId: `0x${string}`;
}): Promise<PublicElectionState> {
  const { ethers } = await import("ethers");
  const provider = new ethers.JsonRpcProvider(params.rpcUrl);
  const registry = new ethers.Contract(params.registryAddress, ELECTION_REGISTRY_ABI, provider);
  const ballots = new ethers.Contract(params.ballotAddress, BALLOT_COMMITMENT_ABI, provider);

  const election = await registry.elections(params.electionId);
  const totalBallots = await ballots.ballotCountByElection(params.electionId);

  return {
    electionId: params.electionId,
    metadataHash: election.metadataHash,
    finalized: Boolean(election.finalized),
    totalBallots: BigInt(totalBallots),
  };
}
