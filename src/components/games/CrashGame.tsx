import React, { useEffect, useRef, useState } from 'react';
import { useCasino } from '@/contexts/CasinoContext';
import { playRound, ensureSession } from '@/lib/engine';
import { GameLayout, StakeInput, FairnessStrip, ResultBanner, HistoryStrip } from './shared';
import { PrimaryButton, GhostButton, Pill, Confetti } from '@/components/common/Ui';
import { fmtCredits } from '@/lib/format';
import { Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';

type RoundState = 'WAITING' | 'BETTING_OPEN' | 'RUNNING' | 'CRASHED' | 'SETTLED';

const fakePlayers = ['NeonDrifter', 'SolStacker', 'VaultRunner', 'QuantumFox', 'ChipWizard', 'LunarByte', 'OrbitOwl', 'ByteBaron'];

export const CrashGame: React.FC<{ gameTitle: string }> = ({ gameTitle }) => {
  const { wager, settle, trackMetric, nextNonce, clientSeed } = useCasino();
  const [stake, setStake] = useState(100);
  const [autoCashout, setAutoCashout] = useState(2);
  const [state, setState] = useState<RoundState>('WAITING');
  const [multiplier, setMultiplier] = useState(1);
  const [crashPoint, setCrashPoint] = useState<number | null>(null);
  const [betPlaced, setBetPlaced] = useState(false);
  const [cashedAt, setCashedAt] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(5);
  const [history, setHistory] = useState<{ label: string; win: boolean }[]>([]);
  const [banner, setBanner] = useState<{ status: 'idle' | 'win' | 'loss'; text: string }>({ status: 'idle', text: '' });
  const [hash, setHash] = useState('');
  const [source, setSource] = useState<'server' | 'local' | null>(null);
  const [nonce, setNonceLocal] = useState(0);
  const [feed, setFeed] = useState<{ name: string; at: number }[]>([]);
  const [confetti, setConfetti] = useState(false);
  const raf = useRef<number>();
  const stateRef = useRef({ betPlaced: false, cashedAt: null as number | null, stake: 100, autoCashout: 2 });

  useEffect(() => { ensureSession().then((s) => setHash(s.serverSeedHash)); }, []);
  useEffect(() => { stateRef.current = { betPlaced, cashedAt, stake, autoCashout }; }, [betPlaced, cashedAt, stake, autoCashout]);

  /* betting window countdown */
  useEffect(() => {
    if (state !== 'WAITING') return;
    setMultiplier(1);
    setCrashPoint(null);
    setCashedAt(null);
    setFeed([]);
    setCountdown(5);
    const t = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(t); startRound(); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const startRound = async () => {
    const n = nextNonce();
    setNonceLocal(n);
    let point = 1.5;
    try {
      const round = await playRound({ game: 'crash', nonce: n, clientSeed });
      point = Number(round.outcome.crashPoint ?? 1.5);
      setHash(round.serverSeedHash);
      setSource(round.source);
    } catch { /* fallback point */ }
    setCrashPoint(point);
    setState('RUNNING');

    const startedAt = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - startedAt) / 1000;
      const m = Math.max(1, Math.pow(Math.E, 0.11 * elapsed * 3));
      const current = Math.floor(m * 100) / 100;

      // simulated crowd cash-outs
      if (Math.random() < 0.03) {
        setFeed((f) => [{ name: fakePlayers[Math.floor(Math.random() * fakePlayers.length)], at: current }, ...f].slice(0, 6));
      }

      if (current >= point) {
        setMultiplier(point);
        endRound(point);
        return;
      }
      setMultiplier(current);

      const s = stateRef.current;
      if (s.betPlaced && s.cashedAt === null && s.autoCashout > 1 && current >= s.autoCashout) {
        doCashOut(current, point);
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const doCashOut = (at: number, point: number) => {
    const s = stateRef.current;
    if (!s.betPlaced || s.cashedAt !== null) return;
    const payout = Math.round(s.stake * at);
    setCashedAt(at);
    stateRef.current.cashedAt = at;
    settle(payout, gameTitle, {
      game: gameTitle, engine: 'crash', stake: s.stake, payout, multiplier: at,
      outcome: `Cashed out at ${at.toFixed(2)}x (round crashed at ${point.toFixed(2)}x)`, nonce, serverSeedHash: hash,
    });
    trackMetric('rounds_played', 1, gameTitle);
    if (at >= 2) trackMetric('crash_cashout_2x');
    setBanner({ status: 'win', text: `Cashed out at ${at.toFixed(2)}x for ${fmtCredits(payout)} credits` });
    if (at >= 5) { setConfetti(true); setTimeout(() => setConfetti(false), 2200); }
  };

  const endRound = (point: number) => {
    if (raf.current) cancelAnimationFrame(raf.current);
    setState('CRASHED');
    const s = stateRef.current;
    if (s.betPlaced && s.cashedAt === null) {
      settle(0, gameTitle, {
        game: gameTitle, engine: 'crash', stake: s.stake, payout: 0, multiplier: 0,
        outcome: `Crashed at ${point.toFixed(2)}x before cash-out`, nonce, serverSeedHash: hash,
      });
      trackMetric('rounds_played', 1, gameTitle);
      setBanner({ status: 'loss', text: `Crashed at ${point.toFixed(2)}x — the round ended before you cashed out` });
    }
    setHistory((h) => [{ label: `${point.toFixed(2)}x`, win: point >= 2 }, ...h]);
    setBetPlaced(false);
    stateRef.current.betPlaced = false;
    setTimeout(() => setState('WAITING'), 2600);
  };

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  const placeBet = () => {
    if (betPlaced || state !== 'WAITING') return;
    if (!wager(stake, gameTitle)) return;
    setBetPlaced(true);
    stateRef.current.betPlaced = true;
    setBanner({ status: 'idle', text: '' });
  };

  const height = Math.min(100, (Math.log(multiplier) / Math.log(20)) * 100);

  return (
    <>
      <Confetti show={confetti} />
      <GameLayout
        title="Nova Crash"
        subtitle="Server-generated crash point · manual or automatic cash-out"
        controls={
          <>
            <StakeInput value={stake} onChange={setStake} disabled={betPlaced} />
            <div>
              <label htmlFor="autoc" className="mb-1.5 block text-xs font-medium text-slate-400">Auto cash-out at</label>
              <input id="autoc" type="number" step="0.1" min="1.01" value={autoCashout} onChange={(e) => setAutoCashout(Number(e.target.value))}
                className="num w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-[#8b5cf6]" />
            </div>
            {state === 'RUNNING' && betPlaced && cashedAt === null ? (
              <PrimaryButton className="w-full" onClick={() => doCashOut(multiplier, crashPoint || multiplier)}>
                Cash out {fmtCredits(Math.round(stake * multiplier))}
              </PrimaryButton>
            ) : (
              <PrimaryButton className="w-full" onClick={placeBet} disabled={betPlaced || state !== 'WAITING'}>
                {betPlaced ? 'Bet placed — waiting for launch' : state === 'WAITING' ? `Place bet (${countdown}s)` : 'Round in progress'}
              </PrimaryButton>
            )}
            <GhostButton className="w-full py-2 text-xs" onClick={() => setAutoCashout(1.5)}>Preset 1.5x</GhostButton>
            <ResultBanner status={banner.status} text={banner.text} />
          </>
        }
        stats={
          <div className="space-y-2 text-xs">
            <p className="font-semibold text-white">Recent multipliers</p>
            <HistoryStrip items={history} />
            <p className="pt-3 font-semibold text-white">Live cash-outs</p>
            {feed.length === 0 && <p className="text-slate-600">Waiting for the next round…</p>}
            {feed.map((f, i) => (
              <div key={i} className="flex justify-between text-slate-400"><span>{f.name}</span><span className="num text-[#32d583]">{f.at.toFixed(2)}x</span></div>
            ))}
          </div>
        }
        history={<div className="px-1"><FairnessStrip serverSeedHash={hash} nonce={nonce} source={source} /></div>}
      >
        <div className="relative h-64 overflow-hidden rounded-2xl border border-white/[0.06] bg-[radial-gradient(circle_at_50%_120%,rgba(139,92,246,0.25),transparent_60%)] grid-lines">
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <p className={cn('num text-6xl font-bold transition-colors',
                state === 'CRASHED' ? 'text-[#f97066]' : cashedAt ? 'text-[#32d583]' : 'text-white')}>
                {multiplier.toFixed(2)}x
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">
                {state === 'WAITING' && `Next round in ${countdown}s`}
                {state === 'RUNNING' && 'In flight'}
                {state === 'CRASHED' && 'Crashed'}
              </p>
              {cashedAt && <Pill tone="green" className="mt-2">Secured at {cashedAt.toFixed(2)}x</Pill>}
            </div>
          </div>
          <div
            className="absolute left-6 transition-all duration-100"
            style={{ bottom: `${8 + height * 0.75}%`, transform: `translateX(${height * 3}px)` }}
          >
            <Rocket className={cn('h-8 w-8 -rotate-45', state === 'CRASHED' ? 'text-[#f97066]' : 'text-[#14f1d9]')} />
          </div>
          <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
            <polyline
              points={`24,${256 - 20} ${24 + height * 3},${256 - 20 - height * 1.9}`}
              stroke={state === 'CRASHED' ? '#f97066' : '#14f1d9'} strokeWidth="2" fill="none" opacity="0.6"
            />
          </svg>
        </div>
        <p className="mt-3 text-center text-[11px] text-slate-500" role="status" aria-live="polite">
          Round state: {state} · crash point is generated before launch and revealed on settlement.
        </p>
      </GameLayout>
    </>
  );
};

export default CrashGame;
