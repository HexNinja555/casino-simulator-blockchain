/**
 * Provably-fair simulator primitives.
 *
 * The platform commits to a secret server seed by publishing its SHA-256 hash.
 * Outcomes are derived deterministically from HMAC(serverSeed, clientSeed:nonce:cursor)
 * so that any past round can be re-derived once the server seed is revealed.
 *
 * This is an educational fairness demonstration for a play-credit simulator and
 * is not a substitute for regulatory game certification.
 */

const enc = new TextEncoder();

const toHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

/** Synchronous fallback hash (FNV-1a x 4 lanes) used when SubtleCrypto is unavailable. */
export function fallbackHash(input: string): string {
  const lanes = [0x811c9dc5, 0x01000193, 0x9e3779b9, 0x85ebca6b];
  for (let i = 0; i < input.length; i++) {
    for (let l = 0; l < 4; l++) {
      lanes[l] ^= input.charCodeAt(i) + l * 31;
      lanes[l] = Math.imul(lanes[l], 16777619) >>> 0;
    }
  }
  return lanes.map((l) => l.toString(16).padStart(8, '0')).join('');
}

export async function sha256(input: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      return toHex(await crypto.subtle.digest('SHA-256', enc.encode(input)));
    }
  } catch {
    /* falls through */
  }
  return fallbackHash(input) + fallbackHash(input.split('').reverse().join(''));
}

export async function hmacHex(key: string, message: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const cryptoKey = await crypto.subtle.importKey(
        'raw',
        enc.encode(key),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign'],
      );
      const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(message));
      return toHex(sig);
    }
  } catch {
    /* falls through */
  }
  return fallbackHash(key + '|' + message) + fallbackHash(message + '|' + key);
}

export function randomSeed(len = 32): string {
  const bytes = new Uint8Array(len);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Turn a hex digest into a list of floats in [0,1). */
export function floatsFromHex(hex: string, count = 1): number[] {
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const slice = hex.slice((i * 8) % (hex.length - 8), ((i * 8) % (hex.length - 8)) + 8);
    out.push(parseInt(slice, 16) / 0x100000000);
  }
  return out;
}

export interface SeedContext {
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
}

export async function deriveFloats(ctx: SeedContext, count = 1, cursor = 0): Promise<number[]> {
  const digest = await hmacHex(ctx.serverSeed, `${ctx.clientSeed}:${ctx.nonce}:${cursor}`);
  const floats = floatsFromHex(digest, Math.min(count, 8));
  if (count <= 8) return floats;
  const more = await deriveFloats(ctx, count - 8, cursor + 1);
  return [...floats, ...more];
}

/* ----------------------------- game resolvers ---------------------------- */

export async function resolveRoulette(ctx: SeedContext): Promise<number> {
  const [f] = await deriveFloats(ctx, 1);
  return Math.floor(f * 37); // 0-36 single zero
}

export async function resolveDice(ctx: SeedContext): Promise<number> {
  const [f] = await deriveFloats(ctx, 1);
  return Math.round(f * 10000) / 100; // 0.00 - 100.00
}

export async function resolveCrash(ctx: SeedContext): Promise<number> {
  const [f] = await deriveFloats(ctx, 1);
  // 1% house edge, classic crash distribution, capped for the simulator.
  const raw = Math.max(1, (1 - 0.01) / Math.max(1e-9, 1 - f));
  return Math.min(1000, Math.floor(raw * 100) / 100);
}

export async function resolveMines(ctx: SeedContext, mines: number, tiles = 25): Promise<number[]> {
  const floats = await deriveFloats(ctx, tiles);
  const idx = Array.from({ length: tiles }, (_, i) => i);
  // Fisher-Yates driven by the derived float stream.
  for (let i = tiles - 1; i > 0; i--) {
    const j = Math.floor(floats[tiles - 1 - i] * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, mines).sort((a, b) => a - b);
}

export async function resolvePlinko(ctx: SeedContext, rows: number): Promise<number[]> {
  const floats = await deriveFloats(ctx, rows);
  return floats.map((f) => (f < 0.5 ? 0 : 1)); // 0 = left, 1 = right
}

export async function resolveShuffledDeck(ctx: SeedContext, decks = 6): Promise<number[]> {
  const size = 52 * decks;
  const floats = await deriveFloats(ctx, Math.min(size, 64));
  const cards = Array.from({ length: size }, (_, i) => i % 52);
  for (let i = size - 1; i > 0; i--) {
    const f = floats[(size - 1 - i) % floats.length];
    const j = Math.floor(((f * (i + 1) * 9301 + 49297) % (i + 1)));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

/* ------------------------------ payout tables ---------------------------- */

export const minesMultiplier = (mines: number, revealed: number, houseEdge = 0.01) => {
  if (revealed === 0) return 1;
  let m = 1;
  for (let i = 0; i < revealed; i++) {
    m *= (25 - i) / (25 - mines - i);
  }
  return Math.floor(m * (1 - houseEdge) * 100) / 100;
};

export const plinkoMultipliers: Record<number, Record<string, number[]>> = {
  8: {
    low: [5.6, 2.1, 1.1, 1, 0.5, 1, 1.1, 2.1, 5.6],
    medium: [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13],
    high: [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29],
  },
  12: {
    low: [10, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 10],
    medium: [33, 11, 4, 2, 1.1, 0.6, 0.3, 0.6, 1.1, 2, 4, 11, 33],
    high: [170, 24, 8.1, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 8.1, 24, 170],
  },
  16: {
    low: [16, 9, 2, 1.4, 1.4, 1.2, 1.1, 1, 0.5, 1, 1.1, 1.2, 1.4, 1.4, 2, 9, 16],
    medium: [110, 41, 10, 5, 3, 1.5, 1, 0.5, 0.3, 0.5, 1, 1.5, 3, 5, 10, 41, 110],
    high: [1000, 130, 26, 9, 4, 2, 0.2, 0.2, 0.2, 0.2, 0.2, 2, 4, 9, 26, 130, 1000],
  },
};
