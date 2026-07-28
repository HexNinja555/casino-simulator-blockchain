import { supabase } from '@/lib/supabase';
import {
  SeedContext,
  randomSeed,
  sha256,
  resolveRoulette,
  resolveDice,
  resolveCrash,
  resolveMines,
  resolvePlinko,
  resolveShuffledDeck,
  minesMultiplier,
} from '@/lib/fairness';

/**
 * Outcome transport.
 *
 * Primary path: the `casino-round` Supabase edge function derives the round
 * outcome from a server-held seed the client never sees. If the network call
 * fails the client falls back to the same deterministic derivation using the
 * locally committed seed so the simulator degrades gracefully offline.
 */

export type EngineGame = 'roulette' | 'dice' | 'crash' | 'mines' | 'plinko' | 'blackjack';

export interface RoundRequest {
  game: EngineGame;
  nonce: number;
  clientSeed: string;
  params?: Record<string, unknown>;
}

export interface RoundResponse {
  outcome: Record<string, unknown>;
  serverSeedHash: string;
  source: 'server' | 'local';
  requestId: string;
}

interface LocalSession {
  sessionId: string;
  serverSeed: string;
  serverSeedHash: string;
}

let session: LocalSession | null = null;
let remoteSessionId: string | null = null;

export async function ensureSession(): Promise<LocalSession> {
  if (session) return session;
  const serverSeed = randomSeed();
  session = { sessionId: randomSeed(8), serverSeed, serverSeedHash: await sha256(serverSeed) };
  try {
    const { data } = await supabase.functions.invoke('casino-round', { body: { action: 'commit' } });
    if (data?.sessionId && data?.serverSeedHash) {
      remoteSessionId = data.sessionId;
      session = { sessionId: data.sessionId, serverSeed, serverSeedHash: data.serverSeedHash };
    }
  } catch {
    /* offline fallback keeps the local commitment */
  }
  return session;
}

export async function rotateSession(): Promise<{ revealedSeed: string | null; next: LocalSession }> {
  let revealedSeed: string | null = session?.serverSeed ?? null;
  if (remoteSessionId) {
    try {
      const { data } = await supabase.functions.invoke('casino-round', {
        body: { action: 'reveal', sessionId: remoteSessionId },
      });
      if (data?.serverSeed) revealedSeed = data.serverSeed;
    } catch {
      /* keep local reveal */
    }
  }
  session = null;
  remoteSessionId = null;
  const next = await ensureSession();
  return { revealedSeed, next };
}

const requestId = () => 'req_' + Math.random().toString(36).slice(2, 10);

export async function playRound(req: RoundRequest): Promise<RoundResponse> {
  const s = await ensureSession();
  const rid = requestId();

  if (remoteSessionId) {
    try {
      const { data, error } = await supabase.functions.invoke('casino-round', {
        body: {
          action: 'play',
          sessionId: remoteSessionId,
          clientSeed: req.clientSeed,
          nonce: req.nonce,
          game: req.game,
          params: req.params ?? {},
        },
      });
      if (!error && data?.outcome) {
        return { outcome: data.outcome, serverSeedHash: data.serverSeedHash, source: 'server', requestId: rid };
      }
    } catch {
      /* fall through to local derivation */
    }
  }

  const ctx: SeedContext = {
    serverSeed: s.serverSeed,
    serverSeedHash: s.serverSeedHash,
    clientSeed: req.clientSeed,
    nonce: req.nonce,
  };

  let outcome: Record<string, unknown> = {};
  switch (req.game) {
    case 'roulette':
      outcome = { number: await resolveRoulette(ctx) };
      break;
    case 'dice':
      outcome = { roll: await resolveDice(ctx) };
      break;
    case 'crash':
      outcome = { crashPoint: await resolveCrash(ctx) };
      break;
    case 'mines': {
      const mines = Number(req.params?.mines ?? 3);
      const positions = await resolveMines(ctx, mines);
      outcome = {
        minePositions: positions,
        commitment: await sha256(`${s.serverSeed}:${req.nonce}:${positions.join(',')}`),
        multipliers: Array.from({ length: 25 - mines }, (_, i) => minesMultiplier(mines, i + 1)),
      };
      break;
    }
    case 'plinko': {
      const rows = Number(req.params?.rows ?? 16);
      const path = await resolvePlinko(ctx, rows);
      outcome = { path, slot: path.reduce((a, b) => a + b, 0), rows };
      break;
    }
    case 'blackjack':
      outcome = { shoe: (await resolveShuffledDeck(ctx)).slice(0, 40) };
      break;
  }

  return { outcome, serverSeedHash: s.serverSeedHash, source: 'local', requestId: rid };
}
