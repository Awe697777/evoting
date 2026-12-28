// Dashboard route entry (lazy-load WebGL components).
// Shows aggregate/public data only; no per-voter/per-ballot identities or plaintext.
export async function loadDashboard() {
  const [{ TurnoutScene }] = await Promise.all([import("../../components/webgl/TurnoutScene")]);
  return { TurnoutScene };
}

