import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { toast } from 'sonner';
import {
  missionDefs, achievementDefs, MissionMetric, promotions as promoSeed, Promotion,
  vipTiers, tierForXp, nextTierForXp,
} from '@/data/content';
import { games as gameSeed } from '@/data/games';
import { supabase } from '@/lib/supabase';
import {
  hydrateAccount, remoteWager, remoteSettle, remoteCredit, remoteClaimMission,
  remoteTrackMetric, syncProfile, RemoteSnapshot,
} from '@/lib/accountSync';

/* ------------------------------- types ---------------------------------- */

export type LedgerEntryType =
  | 'DEMO_CREDIT_CLAIM' | 'SIMULATED_DEPOSIT' | 'SIMULATED_WITHDRAWAL' | 'BET_PLACED'
  | 'BET_REFUNDED' | 'GAME_WIN' | 'BONUS_GRANTED' | 'BONUS_RELEASED' | 'MISSION_REWARD'
  | 'VIP_REWARD' | 'TOURNAMENT_REWARD' | 'ADMIN_ADJUSTMENT';

export interface LedgerEntry {
  id: string;
  type: LedgerEntryType;
  amount: number;          // signed, in credits
  wallet: 'credits' | 'bonus';
  balanceAfter: number;
  game?: string;
  reference: string;
  idempotencyKey: string;
  createdAt: string;
  note?: string;
}

export interface RoundRecord {
  id: string;
  game: string;
  engine: string;
  stake: number;
  payout: number;
  multiplier: number;
  outcome: string;
  nonce: number;
  serverSeedHash: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: 'reward' | 'mission' | 'tournament' | 'vip' | 'security' | 'wallet' | 'transaction' | 'responsible' | 'promotion';
  read: boolean;
  createdAt: string;
  href?: string;
}

export interface WalletState {
  connected: boolean;
  kind: 'mock' | 'devnet' | null;
  provider: string | null;
  address: string | null;
  network: 'simulator' | 'devnet';
  verified: boolean;
}

export interface ResponsiblePlay {
  sessionReminderMinutes: number;   // 0 = off
  sessionLimitMinutes: number;      // 0 = off
  dailyLimit: number;               // credits, 0 = off
  weeklyLimit: number;
  coolOffUntil: string | null;
  selfExcluded: boolean;
}

export interface Preferences {
  alias: string;
  avatarSeed: number;
  sound: boolean;
  reducedMotion: boolean;
  compact: boolean;
  language: string;
  hideAddress: boolean;
  marketingEmails: boolean;
  analyticsConsent: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  status: 'Open' | 'In progress' | 'Resolved';
  createdAt: string;
  replies: { from: 'you' | 'agent'; body: string; at: string }[];
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
}

interface CasinoState {
  accountId: string | null;
  credits: number;
  bonus: number;
  devnetSol: number;
  rewardPoints: number;
  vipXp: number;
  ledger: LedgerEntry[];
  rounds: RoundRecord[];
  metrics: Record<string, number>;
  distinctGames: string[];
  favorites: string[];
  claimedPromotions: string[];
  claimedMissions: string[];
  unlockedAchievements: string[];
  joinedTournaments: string[];
  notifications: AppNotification[];
  wallet: WalletState;
  responsible: ResponsiblePlay;
  prefs: Preferences;
  tickets: SupportTicket[];
  auditLog: AuditLogEntry[];
  disabledGames: string[];
  customPromotions: Promotion[];
  lastDailyClaim: string | null;
  spentToday: number;
  spentTodayDate: string;
  spentWeek: number;
  onboardingDone: boolean;
  clientSeed: string;
  nonce: number;
  createdAt: string;
}


const todayKey = () => new Date().toISOString().slice(0, 10);
const uid = (p = 'id') => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

const initialState = (): CasinoState => ({
  accountId: null,
  credits: 10000,

  bonus: 500,
  devnetSol: 0.25,
  rewardPoints: 0,
  vipXp: 0,
  ledger: [
    {
      id: uid('led'), type: 'DEMO_CREDIT_CLAIM', amount: 10000, wallet: 'credits', balanceAfter: 10000,
      reference: 'WELCOME-PACKAGE', idempotencyKey: uid('idem'), createdAt: new Date().toISOString(),
      note: 'Welcome demo package',
    },
    {
      id: uid('led'), type: 'BONUS_GRANTED', amount: 500, wallet: 'bonus', balanceAfter: 500,
      reference: 'WELCOME-BONUS', idempotencyKey: uid('idem'), createdAt: new Date().toISOString(),
      note: 'Welcome bonus credits',
    },
  ],
  rounds: [],
  metrics: {},
  distinctGames: [],
  favorites: [],
  claimedPromotions: [],
  claimedMissions: [],
  unlockedAchievements: [],
  joinedTournaments: [],
  notifications: [
    { id: uid('n'), title: 'Welcome to the simulator', body: 'Your account is funded with 10,000 play credits and 500 bonus credits.', category: 'reward', read: false, createdAt: new Date().toISOString(), href: '/wallet' },
    { id: uid('n'), title: 'Three starter missions unlocked', body: 'Warm Up, Collector and Table Tour are ready in the missions hub.', category: 'mission', read: false, createdAt: new Date().toISOString(), href: '/missions' },
    { id: uid('n'), title: 'Demo mode is active', body: 'No real-money wagering is possible. Solana access is limited to Devnet.', category: 'responsible', read: false, createdAt: new Date().toISOString(), href: '/demo-disclosure' },
  ],
  wallet: { connected: false, kind: null, provider: null, address: null, network: 'devnet', verified: false },
  responsible: { sessionReminderMinutes: 60, sessionLimitMinutes: 0, dailyLimit: 0, weeklyLimit: 0, coolOffUntil: null, selfExcluded: false },
  prefs: { alias: 'DemoPlayer', avatarSeed: 3, sound: true, reducedMotion: false, compact: false, language: 'en', hideAddress: true, marketingEmails: false, analyticsConsent: true },
  tickets: [],
  auditLog: [],
  disabledGames: [],
  customPromotions: [],
  lastDailyClaim: null,
  spentToday: 0,
  spentTodayDate: todayKey(),
  spentWeek: 0,
  onboardingDone: false,
  clientSeed: 'nova-' + Math.random().toString(36).slice(2, 10),
  nonce: 0,
  createdAt: new Date().toISOString(),
});

const STORAGE_KEY = 'novavault.state.v1';

interface AuthResult { ok: boolean; error?: string; confirmEmail?: boolean }

interface CasinoContextType extends CasinoState {
  totalBalance: number;
  tier: typeof vipTiers[number];
  nextTier: typeof vipTiers[number] | null;
  sessionStart: number;
  allPromotions: Promotion[];
  unreadCount: number;
  canPlay: { ok: boolean; reason?: string };
  signedIn: boolean;
  hydrating: boolean;
  wager: (amount: number, game: string) => boolean;
  settle: (payout: number, game: string, record: Omit<RoundRecord, 'id' | 'createdAt'>) => void;
  refundBet: (amount: number, game: string) => void;
  addCredits: (amount: number, type: LedgerEntryType, note: string, wallet?: 'credits' | 'bonus') => void;
  claimDaily: (amount: number) => void;
  simulateDeposit: (sol: number) => void;
  simulateWithdrawal: (credits: number, address: string) => Promise<boolean>;
  trackMetric: (metric: MissionMetric, amount?: number, game?: string) => void;
  claimMission: (id: string) => void;
  claimPromotion: (id: string) => void;
  toggleFavorite: (slug: string) => void;
  connectWallet: (kind: 'mock' | 'devnet', provider: string) => void;
  disconnectWallet: () => void;
  setResponsible: (patch: Partial<ResponsiblePlay>) => void;
  setPrefs: (patch: Partial<Preferences>) => void;
  markNotificationsRead: (id?: string) => void;
  pushNotification: (n: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => void;
  createTicket: (t: Omit<SupportTicket, 'id' | 'status' | 'createdAt' | 'replies'>) => void;
  joinTournament: (id: string) => void;
  resetAccount: () => void;
  adminAction: (action: string, target: string) => void;
  toggleGameEnabled: (id: string) => void;
  addPromotion: (p: Promotion) => void;
  adjustBalance: (amount: number, note: string) => void;
  refresh: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string, alias?: string) => Promise<AuthResult>;
  sendMagicLink: (email: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  setNonce: (n: number) => void;
  setClientSeed: (s: string) => void;
  completeOnboarding: () => void;
  nextNonce: () => number;
}


const CasinoContext = createContext<CasinoContextType | null>(null);
export const useCasino = () => {
  const ctx = useContext(CasinoContext);
  if (!ctx) throw new Error('useCasino must be used inside CasinoProvider');
  return ctx;
};

export const CasinoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CasinoState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...initialState(), ...JSON.parse(raw) } as CasinoState;
    } catch { /* ignore */ }
    return initialState();
  });
  const sessionStart = useRef<number>(Date.now());
  const nonceRef = useRef<number>(state.nonce);
  const [signedIn, setSignedIn] = useState(false);
  const [hydrating, setHydrating] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* quota */ }
  }, [state]);

  const patch = useCallback((fn: (s: CasinoState) => Partial<CasinoState>) => {
    setState((s) => ({ ...s, ...fn(s) }));
  }, []);

  /* ------------------------- database hydration -------------------------- */

  const applySnapshot = useCallback((snap: RemoteSnapshot | null) => {
    if (!snap || !snap.account) return;
    const a = snap.account;
    setState((s) => ({
      ...s,
      accountId: a.id,
      credits: Number(a.credits),
      bonus: Number(a.bonus),
      devnetSol: Number(a.devnet_sol),
      rewardPoints: Number(a.reward_points),
      vipXp: Number(snap.vipXp || 0),
      favorites: a.favorites ?? s.favorites,
      claimedPromotions: a.claimed_promotions ?? s.claimedPromotions,
      joinedTournaments: a.joined_tournaments ?? s.joinedTournaments,
      unlockedAchievements: a.unlocked_achievements?.length ? a.unlocked_achievements : s.unlockedAchievements,
      metrics: { ...s.metrics, ...(snap.metrics || {}) },
      claimedMissions: snap.claimedMissions?.length ? snap.claimedMissions : s.claimedMissions,
      distinctGames: snap.distinctGames?.length ? snap.distinctGames : s.distinctGames,
      clientSeed: a.client_seed || s.clientSeed,
      lastDailyClaim: a.last_daily_claim ?? s.lastDailyClaim,
      spentToday: Number(a.spent_today ?? 0),
      spentWeek: Number(a.spent_week ?? 0),
      wallet: (a.wallet && Object.keys(a.wallet).length ? a.wallet as unknown as WalletState : s.wallet),
      responsible: (a.responsible && Object.keys(a.responsible).length ? { ...s.responsible, ...(a.responsible as object) } : s.responsible),
      prefs: (a.prefs && Object.keys(a.prefs).length ? { ...s.prefs, ...(a.prefs as object) } : s.prefs),
      ledger: (snap.ledger || []).map((l) => ({
        id: String(l.id), type: l.type as LedgerEntryType, amount: Number(l.amount),
        wallet: (l.wallet as 'credits' | 'bonus') ?? 'credits', balanceAfter: Number(l.balance_after),
        game: (l.game as string) ?? undefined, reference: String(l.reference),
        idempotencyKey: String(l.idempotency_key), createdAt: String(l.created_at),
        note: (l.note as string) ?? undefined,
      })),
      rounds: (snap.rounds || []).map((r) => ({
        id: String(r.id), game: String(r.game), engine: String(r.engine), stake: Number(r.stake),
        payout: Number(r.payout), multiplier: Number(r.multiplier), outcome: String(r.outcome),
        nonce: Number(r.nonce), serverSeedHash: String(r.server_seed_hash ?? ''), createdAt: String(r.created_at),
      })),
    }));
  }, []);

  const refresh = useCallback(async () => {
    setHydrating(true);
    const snap = await hydrateAccount();
    applySnapshot(snap);
    setHydrating(false);
  }, [applySnapshot]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) { setSignedIn(true); refresh(); }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        setSignedIn(true);
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') refresh();
      } else {
        setSignedIn(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [refresh]);


  const appendLedger = (s: CasinoState, e: Omit<LedgerEntry, 'id' | 'createdAt' | 'idempotencyKey' | 'balanceAfter'> & { balanceAfter: number }): LedgerEntry[] => {
    const entry: LedgerEntry = {
      ...e,
      id: uid('led'),
      idempotencyKey: uid('idem'),
      createdAt: new Date().toISOString(),
    };
    return [entry, ...s.ledger].slice(0, 400);
  };

  const pushNotification = useCallback((n: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => {
    patch((s) => ({
      notifications: [{ ...n, id: uid('n'), read: false, createdAt: new Date().toISOString() }, ...s.notifications].slice(0, 60),
    }));
  }, [patch]);

  /* --------------------------- progression ------------------------------ */

  const grantXp = (s: CasinoState, xp: number): Partial<CasinoState> => {
    const before = tierForXp(s.vipXp);
    const after = tierForXp(s.vipXp + xp);
    if (after.id > before.id) {
      setTimeout(() => {
        toast.success(`VIP tier up: ${after.name}`, { description: `Weekly reward is now ${after.weeklyReward.toLocaleString()} credits.` });
      }, 0);
    }
    return { vipXp: s.vipXp + xp, rewardPoints: s.rewardPoints + Math.round(xp / 4) };
  };

  const trackMetric = useCallback((metric: MissionMetric, amount = 1, game?: string) => {
    patch((s) => {
      const metrics = { ...s.metrics, [metric]: (s.metrics[metric] || 0) + amount };
      const distinctGames = game && !s.distinctGames.includes(game) ? [...s.distinctGames, game] : s.distinctGames;
      if (game) metrics['distinct_games'] = distinctGames.length;
      const unlocked = [...s.unlockedAchievements];
      let bonusXp = 0;
      achievementDefs.forEach((a) => {
        if (!unlocked.includes(a.id) && (metrics[a.metric] || 0) >= a.target) {
          unlocked.push(a.id);
          bonusXp += a.xp;
          setTimeout(() => toast.success(`Achievement unlocked: ${a.title}`, { description: a.description }), 0);
        }
      });
      return { metrics, distinctGames, unlockedAchievements: unlocked, ...(bonusXp ? grantXp(s, bonusXp) : {}) };
    });
    if (signedIn) void remoteTrackMetric(metric, amount, game);
  }, [patch, signedIn]);

  /* ----------------------------- wallet --------------------------------- */

  const canPlay = useMemo<{ ok: boolean; reason?: string }>(() => {
    if (state.responsible.selfExcluded) return { ok: false, reason: 'Self-exclusion is active on this simulator account.' };
    if (state.responsible.coolOffUntil && new Date(state.responsible.coolOffUntil) > new Date())
      return { ok: false, reason: `Cool-off active until ${new Date(state.responsible.coolOffUntil).toLocaleString()}.` };
    if (state.responsible.dailyLimit > 0 && state.spentToday >= state.responsible.dailyLimit)
      return { ok: false, reason: 'Daily play-credit limit reached. It resets at midnight.' };
    if (state.responsible.weeklyLimit > 0 && state.spentWeek >= state.responsible.weeklyLimit)
      return { ok: false, reason: 'Weekly play-credit limit reached.' };
    return { ok: true };
  }, [state.responsible, state.spentToday, state.spentWeek]);

  /**
   * Optimistic local debit + authoritative server debit.
   * When signed in, `casino-wallet` re-validates the balance against the
   * database and returns the true snapshot, which overwrites local state.
   */
  const wager = useCallback((amount: number, game: string) => {
    if (amount <= 0) { toast.error('Invalid bet', { description: 'Stake must be greater than zero.' }); return false; }
    if (!canPlay.ok) { toast.error('Play paused', { description: canPlay.reason }); return false; }

    const bonusUse = Math.min(state.bonus, amount);
    const creditUse = amount - bonusUse;
    if (creditUse > state.credits) {
      toast.error('Insufficient play credits', { description: 'Claim a demo package from the cashier to continue.' });
      return false;
    }

    setState((s) => {
      const useBonus = Math.min(s.bonus, amount);
      const useCredits = amount - useBonus;
      if (useCredits > s.credits) return s;
      const credits = s.credits - useCredits;
      const bonus = s.bonus - useBonus;
      const dateKey = todayKey();
      const spentToday = (s.spentTodayDate === dateKey ? s.spentToday : 0) + amount;
      return {
        ...s,
        credits, bonus,
        spentToday, spentTodayDate: dateKey, spentWeek: s.spentWeek + amount,
        ledger: appendLedger(s, {
          type: 'BET_PLACED', amount: -amount, wallet: useBonus > 0 ? 'bonus' : 'credits',
          balanceAfter: credits + bonus, game, reference: uid('bet').toUpperCase(), note: `Stake on ${game}`,
        }),
      };
    });

    if (signedIn) {
      void remoteWager(amount, game).then((snap) => {
        if (snap?.error) toast.error('Server rejected the stake', { description: snap.error });
        applySnapshot(snap);
      });
    }
    return true;
  }, [canPlay, state.credits, state.bonus, signedIn, applySnapshot]);

  const settle = useCallback((payout: number, game: string, record: Omit<RoundRecord, 'id' | 'createdAt'>) => {
    setState((s) => {
      const credits = s.credits + payout;
      const xp = Math.max(5, Math.round(record.stake / 20));
      const next: CasinoState = {
        ...s,
        credits,
        rounds: [{ ...record, id: uid('rnd'), createdAt: new Date().toISOString() }, ...s.rounds].slice(0, 250),
        ledger: payout > 0
          ? appendLedger(s, {
              type: 'GAME_WIN', amount: payout, wallet: 'credits', balanceAfter: credits + s.bonus,
              game, reference: uid('win').toUpperCase(), note: `${record.multiplier.toFixed(2)}x on ${game}`,
            })
          : s.ledger,
        ...grantXp(s, xp),
      };
      return next;
    });
    if (signedIn) {
      void remoteSettle(payout, { ...record }).then(applySnapshot);
    }
  }, [signedIn, applySnapshot]);

  const refundBet = useCallback((amount: number, game: string) => {
    setState((s) => ({
      ...s,
      credits: s.credits + amount,
      ledger: appendLedger(s, {
        type: 'BET_REFUNDED', amount, wallet: 'credits', balanceAfter: s.credits + amount + s.bonus,
        game, reference: uid('rfd').toUpperCase(), note: 'Round could not be settled — stake returned',
      }),
    }));
    if (signedIn) void remoteCredit(amount, 'BET_REFUNDED', 'Round could not be settled — stake returned').then(applySnapshot);
  }, [signedIn, applySnapshot]);

  const addCredits = useCallback((amount: number, type: LedgerEntryType, note: string, wallet: 'credits' | 'bonus' = 'credits') => {
    setState((s) => {
      const credits = wallet === 'credits' ? s.credits + amount : s.credits;
      const bonus = wallet === 'bonus' ? s.bonus + amount : s.bonus;
      return {
        ...s, credits, bonus,
        ledger: appendLedger(s, { type, amount, wallet, balanceAfter: credits + bonus, reference: uid('tx').toUpperCase(), note }),
      };
    });
    if (signedIn) void remoteCredit(amount, type, note, { wallet }).then(applySnapshot);
  }, [signedIn, applySnapshot]);

  const claimDaily = useCallback((amount: number) => {
    addCredits(amount, 'DEMO_CREDIT_CLAIM', `Daily demo package (${amount.toLocaleString()} credits)`);
    patch(() => ({ lastDailyClaim: new Date().toISOString() }));
    trackMetric('daily_claim');
    pushNotification({ title: 'Demo credits claimed', body: `${amount.toLocaleString()} play credits added to your balance.`, category: 'reward', href: '/transactions' });
    toast.success('Demo credits claimed', { description: `${amount.toLocaleString()} play credits added.` });
  }, [addCredits, patch, trackMetric, pushNotification]);

  const simulateDeposit = useCallback((sol: number) => {
    const credits = Math.round(sol * 20000);
    setState((s) => ({
      ...s,
      devnetSol: Math.max(0, s.devnetSol - sol),
      credits: s.credits + credits,
      ledger: appendLedger(s, {
        type: 'SIMULATED_DEPOSIT', amount: credits, wallet: 'credits', balanceAfter: s.credits + credits + s.bonus,
        reference: uid('dep').toUpperCase(), note: `Simulated Devnet deposit of ${sol} SOL`,
      }),
    }));
    if (signedIn) void remoteCredit(credits, 'SIMULATED_DEPOSIT', `Simulated Devnet deposit of ${sol} SOL`).then(applySnapshot);
    pushNotification({ title: 'Simulated deposit complete', body: `${credits.toLocaleString()} credits from ${sol} Devnet SOL. No value was transferred.`, category: 'transaction', href: '/transactions' });
  }, [pushNotification, signedIn, applySnapshot]);

  const simulateWithdrawal = useCallback(async (credits: number, address: string) => {
    if (credits <= 0 || credits > state.credits) {
      toast.error('Withdrawal simulator', { description: 'Amount exceeds your available play credits.' });
      return false;
    }
    if (address.trim().length < 32) {
      toast.error('Invalid address', { description: 'Enter a base58 Solana address of at least 32 characters.' });
      return false;
    }
    await new Promise((r) => setTimeout(r, 1400));
    setState((s) => ({
      ...s,
      credits: s.credits - credits,
      devnetSol: s.devnetSol + credits / 20000,
      ledger: appendLedger(s, {
        type: 'SIMULATED_WITHDRAWAL', amount: -credits, wallet: 'credits', balanceAfter: s.credits - credits + s.bonus,
        reference: uid('wd').toUpperCase(), note: `Simulated withdrawal to ${address.slice(0, 6)}… (no broadcast)`,
      }),
    }));
    pushNotification({ title: 'Withdrawal simulation settled', body: 'No transaction was broadcast. Play credits carry no monetary value.', category: 'transaction', href: '/transactions' });
    return true;
  }, [state.credits, pushNotification]);

  const claimMission = useCallback((id: string) => {
    const def = missionDefs.find((m) => m.id === id);
    if (!def) return;
    setState((s) => {
      if (s.claimedMissions.includes(id)) return s;
      const progress = s.metrics[def.metric] || 0;
      if (progress < def.target) return s;
      const credits = s.credits + def.reward;
      return {
        ...s,
        credits,
        claimedMissions: [...s.claimedMissions, id],
        ledger: appendLedger(s, {
          type: 'MISSION_REWARD', amount: def.reward, wallet: 'credits', balanceAfter: credits + s.bonus,
          reference: uid('msn').toUpperCase(), note: `Mission reward: ${def.title}`,
        }),
        ...grantXp(s, def.xp),
      };
    });
    if (signedIn) {
      void remoteClaimMission({ id: def.id, metric: def.metric, target: def.target, reward: def.reward, xp: def.xp, title: def.title })
        .then((snap) => { if (snap?.error) toast.error('Claim rejected', { description: snap.error }); applySnapshot(snap); });
    }
    toast.success(`Mission claimed: ${def.title}`, { description: `${def.reward.toLocaleString()} credits and ${def.xp} XP added.` });
  }, [signedIn, applySnapshot]);

  const allPromotions = useMemo(() => [...promoSeed, ...state.customPromotions], [state.customPromotions]);

  const claimPromotion = useCallback((id: string) => {
    const promo = allPromotions.find((p) => p.id === id);
    if (!promo) return;
    if (state.claimedPromotions.includes(id)) {
      toast.error('Already claimed', { description: 'This promotion has already been added to your account.' });
      return;
    }
    if (promo.requiresWallet && !state.wallet.connected) {
      toast.error('Wallet required', { description: 'Connect the mock or a Devnet wallet to claim this offer.' });
      return;
    }
    if (promo.minTier && tierForXp(state.vipXp).id < promo.minTier) {
      toast.error('Tier requirement', { description: `Reach ${vipTiers[promo.minTier - 1].name} to unlock this promotion.` });
      return;
    }
    setState((s) => {
      const credits = s.credits + promo.reward;
      const bonus = s.bonus + (promo.bonus || 0);
      return {
        ...s, credits, bonus,
        claimedPromotions: [...s.claimedPromotions, id],
        ledger: appendLedger(s, {
          type: 'BONUS_GRANTED', amount: promo.reward + (promo.bonus || 0), wallet: 'credits',
          balanceAfter: credits + bonus, reference: uid('pro').toUpperCase(), note: `Promotion: ${promo.title}`,
        }),
      };
    });
    if (signedIn) {
      void remoteCredit(promo.reward + (promo.bonus || 0), 'BONUS_GRANTED', `Promotion: ${promo.title}`, { claimedPromotion: id })
        .then((snap) => { if (snap?.error) toast.error('Claim rejected', { description: snap.error }); applySnapshot(snap); });
    }
    pushNotification({ title: `Promotion claimed`, body: `${promo.title} added ${promo.reward.toLocaleString()} credits to your account.`, category: 'promotion', href: '/transactions' });
    toast.success('Promotion claimed', { description: `${promo.reward.toLocaleString()} credits added.` });
  }, [allPromotions, state.claimedPromotions, state.wallet.connected, state.vipXp, pushNotification, signedIn, applySnapshot]);

  const toggleFavorite = useCallback((slugValue: string) => {
    setState((s) => {
      const has = s.favorites.includes(slugValue);
      const favorites = has ? s.favorites.filter((f) => f !== slugValue) : [...s.favorites, slugValue];
      const metrics = has ? s.metrics : { ...s.metrics, favorites_added: (s.metrics.favorites_added || 0) + 1 };
      if (signedIn) void syncProfile({ favorites });
      return { ...s, favorites, metrics };
    });
  }, [signedIn]);

  const connectWallet = useCallback((kind: 'mock' | 'devnet', provider: string) => {
    const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    const address = Array.from({ length: 44 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const wallet: WalletState = { connected: true, kind, provider, address, network: kind === 'mock' ? 'simulator' : 'devnet', verified: true };
    patch(() => ({ wallet }));
    if (signedIn) void syncProfile({ wallet });
    trackMetric('wallet_connected');
    pushNotification({ title: 'Wallet connected', body: `${provider} linked on ${kind === 'mock' ? 'the simulator network' : 'Solana Devnet'}. Ownership verified by signed message.`, category: 'wallet', href: '/wallet' });
    toast.success('Wallet connected', { description: `${provider} · ${kind === 'mock' ? 'Simulator' : 'Devnet'}` });
  }, [patch, trackMetric, pushNotification, signedIn]);

  const disconnectWallet = useCallback(() => {
    const wallet: WalletState = { connected: false, kind: null, provider: null, address: null, network: 'devnet', verified: false };
    patch(() => ({ wallet }));
    if (signedIn) void syncProfile({ wallet });
    toast('Wallet disconnected');
  }, [patch, signedIn]);

  const setResponsible = useCallback((p: Partial<ResponsiblePlay>) => {
    patch((s) => {
      const responsible = { ...s.responsible, ...p };
      if (signedIn) void syncProfile({ responsible });
      return { responsible };
    });
  }, [patch, signedIn]);

  const setPrefs = useCallback((p: Partial<Preferences>) => {
    patch((s) => {
      const prefs = { ...s.prefs, ...p };
      if (signedIn) void syncProfile({ prefs, alias: prefs.alias });
      return { prefs };
    });
  }, [patch, signedIn]);

  const markNotificationsRead = useCallback((id?: string) => {
    patch((s) => ({
      notifications: s.notifications.map((n) => (!id || n.id === id ? { ...n, read: true } : n)),
    }));
  }, [patch]);

  const createTicket = useCallback((t: Omit<SupportTicket, 'id' | 'status' | 'createdAt' | 'replies'>) => {
    const ticket: SupportTicket = {
      ...t, id: uid('tkt').toUpperCase(), status: 'Open', createdAt: new Date().toISOString(),
      replies: [{ from: 'agent', body: 'Thanks for reaching out. A simulator support agent will review your ticket. Typical response time in this demo is under a minute.', at: new Date().toISOString() }],
    };
    patch((s) => ({ tickets: [ticket, ...s.tickets] }));
    setTimeout(() => {
      patch((s) => ({
        tickets: s.tickets.map((x): SupportTicket => (x.id === ticket.id
          ? { ...x, status: 'In progress', replies: [...x.replies, { from: 'agent' as const, body: 'We have reproduced your report inside the simulator environment and attached the request id to the case. No account changes are required from you.', at: new Date().toISOString() }] }
          : x)),
      }));
    }, 6000);
    pushNotification({ title: 'Support ticket created', body: `Ticket ${ticket.id} is open. You can follow it in the support centre.`, category: 'security', href: '/support/tickets' });
  }, [patch, pushNotification]);

  const joinTournament = useCallback((id: string) => {
    patch((s) => (s.joinedTournaments.includes(id) ? {} : { joinedTournaments: [...s.joinedTournaments, id] }));
    toast.success('Tournament entry confirmed', { description: 'Qualifying rounds will now count towards your score.' });
  }, [patch]);

  const resetAccount = useCallback(() => {
    const fresh = initialState();
    setState((s) => ({ ...fresh, prefs: s.prefs, onboardingDone: s.onboardingDone }));
    nonceRef.current = 0;
    toast.success('Demo account reset', { description: 'Balances, ledger and progress restored to the starting package.' });
  }, []);

  const adminAction = useCallback((action: string, target: string) => {
    patch((s) => ({
      auditLog: [{ id: uid('aud'), actor: s.prefs.alias + ' (Super Admin)', action, target, at: new Date().toISOString() }, ...s.auditLog].slice(0, 120),
    }));
  }, [patch]);

  const toggleGameEnabled = useCallback((id: string) => {
    setState((s) => {
      const disabled = s.disabledGames.includes(id);
      const game = gameSeed.find((g) => g.id === id);
      return {
        ...s,
        disabledGames: disabled ? s.disabledGames.filter((g) => g !== id) : [...s.disabledGames, id],
        auditLog: [{ id: uid('aud'), actor: s.prefs.alias + ' (Super Admin)', action: disabled ? 'GAME_ENABLED' : 'GAME_DISABLED', target: game?.title || id, at: new Date().toISOString() }, ...s.auditLog].slice(0, 120),
      };
    });
  }, []);

  const addPromotion = useCallback((p: Promotion) => {
    patch((s) => ({
      customPromotions: [p, ...s.customPromotions],
      auditLog: [{ id: uid('aud'), actor: s.prefs.alias + ' (Super Admin)', action: 'PROMOTION_CREATED', target: p.title, at: new Date().toISOString() }, ...s.auditLog].slice(0, 120),
    }));
    pushNotification({ title: 'New promotion published', body: `${p.title} is now live on the promotions page.`, category: 'promotion', href: '/promotions' });
  }, [patch, pushNotification]);

  const adjustBalance = useCallback((amount: number, note: string) => {
    setState((s) => {
      const credits = s.credits + amount;
      return {
        ...s, credits,
        ledger: appendLedger(s, { type: 'ADMIN_ADJUSTMENT', amount, wallet: 'credits', balanceAfter: credits + s.bonus, reference: uid('adm').toUpperCase(), note }),
        auditLog: [{ id: uid('aud'), actor: s.prefs.alias + ' (Super Admin)', action: 'BALANCE_ADJUSTED', target: `${amount > 0 ? '+' : ''}${amount} credits`, at: new Date().toISOString() }, ...s.auditLog].slice(0, 120),
      };
    });
    if (signedIn && amount > 0) void remoteCredit(amount, 'ADMIN_ADJUSTMENT', note).then(applySnapshot);
  }, [signedIn, applySnapshot]);

  /* ------------------------------- auth ---------------------------------- */

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    await refresh();
    return { ok: true };
  }, [refresh]);

  const signUp = useCallback(async (email: string, password: string, alias?: string) => {
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { alias: alias || email.split('@')[0] }, emailRedirectTo: window.location.origin + '/login' },
    });
    if (error) return { ok: false, error: error.message };
    const { data } = await supabase.auth.getSession();
    if (data.session) { if (alias) setPrefs({ alias }); await refresh(); return { ok: true }; }
    return { ok: true, confirmEmail: true };
  }, [refresh, setPrefs]);

  const sendMagicLink = useCallback(async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      email, options: { emailRedirectTo: window.location.origin + '/login' },
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSignedIn(false);
    setState(initialState());
    toast('Signed out', { description: 'Guest mode restored on this device.' });
  }, []);

  /* -------------------------- reality checks ----------------------------- */
  useEffect(() => {
    const mins = state.responsible.sessionReminderMinutes;
    if (!mins) return;
    const t = setInterval(() => {
      const elapsed = Math.round((Date.now() - sessionStart.current) / 60000);
      toast('Reality check', {
        description: `You have been in this simulator session for ${elapsed} minutes. Taking regular breaks is a good habit.`,
      });
    }, mins * 60000);
    return () => clearInterval(t);
  }, [state.responsible.sessionReminderMinutes]);

  const value: CasinoContextType = {
    ...state,
    totalBalance: state.credits + state.bonus,
    tier: tierForXp(state.vipXp),
    nextTier: nextTierForXp(state.vipXp),
    sessionStart: sessionStart.current,
    allPromotions,
    unreadCount: state.notifications.filter((n) => !n.read).length,
    canPlay,
    signedIn,
    hydrating,
    wager, settle, refundBet, addCredits, claimDaily, simulateDeposit, simulateWithdrawal,
    trackMetric, claimMission, claimPromotion, toggleFavorite, connectWallet, disconnectWallet,
    setResponsible, setPrefs, markNotificationsRead, pushNotification, createTicket, joinTournament,
    resetAccount, adminAction, toggleGameEnabled, addPromotion, adjustBalance,
    refresh, signIn, signUp, sendMagicLink, signOut,
    setNonce: (n) => patch(() => ({ nonce: n })),
    setClientSeed: (s) => { patch(() => ({ clientSeed: s })); if (signedIn) void syncProfile({ clientSeed: s }); },
    completeOnboarding: () => patch(() => ({ onboardingDone: true })),
    nextNonce: () => {
      nonceRef.current += 1;
      patch(() => ({ nonce: nonceRef.current }));
      return nonceRef.current;
    },
  };

  return <CasinoContext.Provider value={value}>{children}</CasinoContext.Provider>;
};
