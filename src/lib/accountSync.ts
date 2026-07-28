import { supabase } from '@/lib/supabase';

/**
 * Server-authoritative wallet transport.
 *
 * Every balance-changing operation (wager, payout, mission claim, promotion
 * claim, demo credit claim) goes through the `casino-wallet` edge function,
 * which validates the balance against the database and de-duplicates writes
 * with an idempotency key. The browser never decides a balance.
 */

export interface RemoteAccount {
  id: string;
  alias: string;
  credits: number;
  bonus: number;
  devnet_sol: number;
  reward_points: number;
  favorites: string[];
  claimed_promotions: string[];
  unlocked_achievements: string[];
  joined_tournaments: string[];
  wallet: Record<string, unknown>;
  responsible: Record<string, unknown>;
  prefs: Record<string, unknown>;
  client_seed: string;
  nonce: number;
  last_daily_claim: string | null;
  spent_today: number;
  spent_week: number;
  created_at: string;
}

export interface RemoteSnapshot {
  account: RemoteAccount;
  ledger: Record<string, unknown>[];
  rounds: Record<string, unknown>[];
  metrics: Record<string, number>;
  claimedMissions: string[];
  distinctGames: string[];
  vipXp: number;
  duplicate?: boolean;
  error?: string;
}

export const newIdempotencyKey = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
    ? crypto.randomUUID()
    : `idem_${Date.now()}_${Math.random().toString(36).slice(2)}`;

export async function callWallet(body: Record<string, unknown>): Promise<RemoteSnapshot | null> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  const { data, error } = await supabase.functions.invoke('casino-wallet', { body });
  if (error) {
    console.error('casino-wallet error', error);
    return null;
  }
  return data as RemoteSnapshot;
}

export const hydrateAccount = () => callWallet({ action: 'hydrate' });

export const remoteWager = (amount: number, game: string) =>
  callWallet({ action: 'wager', amount, game, idempotencyKey: newIdempotencyKey() });

export const remoteSettle = (payout: number, round: Record<string, unknown>) =>
  callWallet({ action: 'settle', payout, round, idempotencyKey: newIdempotencyKey() });

export const remoteCredit = (amount: number, type: string, note: string, extra: Record<string, unknown> = {}) =>
  callWallet({ action: 'credit', amount, type, note, idempotencyKey: newIdempotencyKey(), ...extra });

export const remoteClaimMission = (mission: { id: string; metric: string; target: number; reward: number; xp: number; title: string }) =>
  callWallet({
    action: 'claim_mission', missionId: mission.id, metric: mission.metric, target: mission.target,
    reward: mission.reward, xp: mission.xp, title: mission.title, idempotencyKey: newIdempotencyKey(),
  });

export const remoteTrackMetric = (metric: string, amount = 1, game?: string) =>
  callWallet({ action: 'track_metric', metric, amount, game });

export const syncProfile = (patch: Record<string, unknown>) =>
  callWallet({ action: 'sync_profile', ...patch });
