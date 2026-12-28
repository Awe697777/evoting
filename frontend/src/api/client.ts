export type ElectionStats = {
  total_ballots: number;
  election_status: string;
};

// Gateway REST client (public aggregate data only).
export async function getElectionStats(baseUrl: string, electionId: string): Promise<ElectionStats> {
  const res = await fetch(`${baseUrl}/api/elections/${encodeURIComponent(electionId)}/stats`);
  if (!res.ok) throw new Error(`stats fetch failed: ${res.status}`);
  return (await res.json()) as ElectionStats;
}
