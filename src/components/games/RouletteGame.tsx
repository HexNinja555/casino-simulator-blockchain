import React, { useMemo, useState } from 'react';
import { useCasino } from '@/contexts/CasinoContext';
import { playRound, ensureSession } from '@/lib/engine';
import { GameLayout, FairnessStrip, ResultBanner, HistoryStrip } from './shared';
import { PrimaryButton, GhostButton, Confetti, Pill } from '@/components/common/Ui';
import { fmtCredits } from '@/lib/format';
import { toast } from 'sonner';
import { RotateCcw, Trash2, Repeat, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const chips = [10, 50, 100, 500, 1000];

type BetKey = string;
interface BetDef { key: BetKey; label: string; numbers: number[]; payout: number }

const outsideBets: BetDef[] = [
  { key: 'red', label: 'Red', numbers: [...REDS], payout: 2 },
  { key: 'black', label: 'Black', numbers: Array.from({ length: 36 }, (_, i) => i + 1).filter((n) => !REDS.has(n)), payout: 2 },
  { key: 'odd', label: 'Odd', numbers: Array.from({ length: 36 }, (_, i) => i + 1).filter((n) => n % 2 === 1), payout: 2 },
  { key: 'even', label: 'Even', numbers: Array.from({ length: 36 }, (_, i) => i + 1).filter((n) => n % 2 === 0), payout: 2 },
  { key: 'low', label: '1–18', numbers: Array.from({ length: 18 }, (_, i) => i + 1), payout: 2 },
  { key: 'high', label: '19–36', numbers: Array.from({ length: 18 }, (_, i) => i + 19), payout: 2 },
  { key: 'dozen1', label: '1st 12', numbers: Array.from({ length: 12 }, (_, i) => i + 1), payout: 3 },
  { key: 'dozen2', label: '2nd 12', numbers: Array.from({ length: 12 }, (_, i) => i + 13), payout: 3 },
  { key: 'dozen3', label: '3rd 12', numbers: Array.from({ length: 12 }, (_, i) => i + 25), payout: 3 },
  { key: 'col1', label: 'Col 1', numbers: [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34], payout: 3 },
  { key: 'col2', label: 'Col 2', numbers: [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35], payout: 3 },
  { key: 'col3', label: 'Col 3', numbers: [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36], payout: 3 },
];

export const RouletteGame: React.FC<{ gameTitle: string }> = ({ gameTitle }) => {
  const { wager, settle, trackMetric, nextNonce, clientSeed, canPlay } = useCasino();
  const [chip, setChip] = useState(50);
  const [bets, setBets] = useState<Record<BetKey, number>>({});
  const [lastBets, setLastBets] = useState<Record<BetKey, number>>({});
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ status: 'idle' | 'win' | 'loss'; text: string }>({ status: 'idle', text: '' });
  const [history, setHistory] = useState<{ label: string; win: boolean }[]>([]);
  const [hash, setHash] = useState('');
  const [source, setSource] = useState<'server' | 'local' | null>(null);
  const [nonce, setNonceLocal] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [confetti, setConfetti] = useState(false);

  React.useEffect(() => { ensureSession().then((s) => setHash(s.serverSeedHash)); }, []);

  const total = useMemo(() => Object.values(bets).reduce((a, b) => a + b, 0), [bets]);

  const place = (key: BetKey) => {
    if (spinning) return;
    setBets((b) => ({ ...b, [key]: (b[key] || 0) + chip }));
  };

  const clear = () => setBets({});
  const undo = () => {
    const keys = Object.keys(bets);
    if (!keys.length) return;
    const last = keys[keys.length - 1];
    setBets((b) => {
      const next = { ...b };
      next[last] -= chip;
      if (next[last] <= 0) delete next[last];
      return next;
    });
  };

  const numbersFor = (key: BetKey): { numbers: number[]; payout: number } => {
    if (key.startsWith('n')) return { numbers: [Number(key.slice(1))], payout: 36 };
    const def = outsideBets.find((o) => o.key === key);
    return def ? { numbers: def.numbers, payout: def.payout } : { numbers: [], payout: 0 };
  };

  const spin = async () => {
    if (total <= 0) { toast.error('Place a bet first', { description: 'Select a chip value and click the layout.' }); return; }
    if (!canPlay.ok) { toast.error('Play paused', { description: canPlay.reason }); return; }
    if (!wager(total, gameTitle)) return;

    setSpinning(true);
    setBanner({ status: 'idle', text: '' });
    setLastBets(bets);
    const n = nextNonce();
    setNonceLocal(n);

    try {
      const round = await playRound({ game: 'roulette', nonce: n, clientSeed });
      const num = Number(round.outcome.number ?? 0);
      setHash(round.serverSeedHash);
      setSource(round.source);
      setRotation((r) => r + 1440 + (360 / 37) * num);
      await new Promise((r) => setTimeout(r, 2400));

      let payout = 0;
      Object.entries(bets).forEach(([key, amount]) => {
        const { numbers, payout: mult } = numbersFor(key);
        if (numbers.includes(num)) payout += amount * mult;
      });

      setResult(num);
      settle(payout, gameTitle, {
        game: gameTitle, engine: 'roulette', stake: total, payout,
        multiplier: payout / Math.max(1, total), outcome: `Number ${num}`, nonce: n, serverSeedHash: round.serverSeedHash,
      });
      trackMetric('rounds_played', 1, gameTitle);
      trackMetric('roulette_rounds');
      setHistory((h) => [{ label: String(num), win: payout > 0 }, ...h]);
      if (payout > 0) {
        setBanner({ status: 'win', text: `${num} ${num === 0 ? 'green' : REDS.has(num) ? 'red' : 'black'} — you won ${fmtCredits(payout)} credits` });
        if (payout > total * 5) { setConfetti(true); setTimeout(() => setConfetti(false), 2200); }
      } else {
        setBanner({ status: 'loss', text: `${num} ${num === 0 ? 'green' : REDS.has(num) ? 'red' : 'black'} — no winning bets this round` });
      }
      setBets({});
    } catch {
      toast.error('Round could not be settled', { description: 'Your stake has been returned.' });
      setBanner({ status: 'loss', text: 'Round failed — stake refunded' });
    } finally {
      setSpinning(false);
    }
  };

  const numbers = Array.from({ length: 36 }, (_, i) => i + 1);

  return (
    <>
      <Confetti show={confetti} />
      <GameLayout
        title="Orbit Roulette"
        subtitle="European single-zero wheel · outcomes settled server-side"
        controls={
          <>
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-400">Chip value</p>
              <div className="grid grid-cols-5 gap-1.5">
                {chips.map((c) => (
                  <button key={c} onClick={() => setChip(c)}
                    className={cn('num rounded-lg border py-2 text-[11px] font-bold transition',
                      chip === c ? 'border-[#8b5cf6] bg-[#8b5cf6]/20 text-white' : 'border-white/10 text-slate-400 hover:bg-white/5')}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2.5">
              <span className="text-xs text-slate-400">Total stake</span>
              <span className="num text-sm font-bold text-white">{fmtCredits(total)}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <GhostButton onClick={undo} disabled={spinning || !total} className="px-2 py-2 text-xs"><RotateCcw className="h-3.5 w-3.5" /> Undo</GhostButton>
              <GhostButton onClick={clear} disabled={spinning || !total} className="px-2 py-2 text-xs"><Trash2 className="h-3.5 w-3.5" /> Clear</GhostButton>
              <GhostButton onClick={() => setBets(lastBets)} disabled={spinning || !Object.keys(lastBets).length} className="px-2 py-2 text-xs"><Repeat className="h-3.5 w-3.5" /> Repeat</GhostButton>
            </div>
            <PrimaryButton className="w-full" onClick={spin} disabled={spinning || total <= 0}>
              {spinning ? <><Loader2 className="h-4 w-4 animate-spin" /> Spinning…</> : 'Spin the wheel'}
            </PrimaryButton>
            <ResultBanner status={banner.status} text={banner.text} />
          </>
        }
        stats={
          <div className="space-y-2 text-xs">
            <p className="font-semibold text-white">Recent numbers</p>
            <HistoryStrip items={history} />
          </div>
        }
        history={<div className="px-1"><FairnessStrip serverSeedHash={hash} nonce={nonce} source={source} /></div>}
      >
        <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start">
          <div className="relative h-48 w-48 shrink-0">
            <div
              className="absolute inset-0 rounded-full border-[6px] border-[#1a2030] bg-[conic-gradient(from_0deg,#0d1018_0deg,#8b5cf6_10deg,#0d1018_20deg,#14f1d9_30deg,#0d1018_40deg,#f97066_50deg,#0d1018_60deg,#8b5cf6_70deg,#0d1018_80deg,#14f1d9_90deg,#0d1018_100deg,#f97066_110deg,#0d1018_120deg,#8b5cf6_130deg,#0d1018_140deg,#14f1d9_150deg,#0d1018_160deg,#f97066_170deg,#0d1018_180deg,#8b5cf6_190deg,#0d1018_200deg,#14f1d9_210deg,#0d1018_220deg,#f97066_230deg,#0d1018_240deg,#8b5cf6_250deg,#0d1018_260deg,#14f1d9_270deg,#0d1018_280deg,#f97066_290deg,#0d1018_300deg,#8b5cf6_310deg,#0d1018_320deg,#14f1d9_330deg,#0d1018_340deg,#f97066_350deg,#0d1018_360deg)] shadow-[0_0_60px_-15px_rgba(139,92,246,0.9)]"
              style={{ transform: `rotate(${rotation}deg)`, transition: 'transform 2.4s cubic-bezier(0.15, 0.9, 0.25, 1)' }}
              aria-hidden="true"
            />
            <div className="absolute inset-8 grid place-items-center rounded-full border border-white/10 bg-[#07080d]">
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">Result</p>
                <p className={cn('num text-3xl font-bold',
                  result === null ? 'text-slate-600' : result === 0 ? 'text-[#32d583]' : REDS.has(result) ? 'text-[#f97066]' : 'text-white')}>
                  {result === null ? '—' : result}
                </p>
              </div>
            </div>
          </div>

          <div className="w-full space-y-2">
            <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1">
              <button onClick={() => place('n0')} className="row-span-3 rounded-lg bg-[#32d583]/25 text-xs font-bold text-[#32d583] transition hover:bg-[#32d583]/40">
                0{bets['n0'] ? <span className="num block text-[9px] text-white">{bets['n0']}</span> : null}
              </button>
              {[2, 1, 0].map((rowOffset) =>
                numbers.filter((n) => n % 3 === (rowOffset === 0 ? 0 : rowOffset)).map((n) => (
                  <button key={n} onClick={() => place(`n${n}`)}
                    className={cn('relative rounded-lg py-2 text-[11px] font-bold transition hover:brightness-125',
                      REDS.has(n) ? 'bg-[#f97066]/25 text-[#f97066]' : 'bg-white/[0.06] text-slate-200')}>
                    {n}
                    {bets[`n${n}`] ? <span className="num absolute -right-0.5 -top-1 rounded-full bg-[#8b5cf6] px-1 text-[8px] text-white">{bets[`n${n}`]}</span> : null}
                  </button>
                )),
              )}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {outsideBets.slice(6).map((b) => (
                <button key={b.key} onClick={() => place(b.key)}
                  className="relative rounded-lg border border-white/10 bg-white/[0.03] py-2 text-[11px] font-semibold text-slate-300 transition hover:bg-white/[0.08]">
                  {b.label}
                  {bets[b.key] ? <span className="num absolute -right-1 -top-1 rounded-full bg-[#8b5cf6] px-1 text-[9px] text-white">{bets[b.key]}</span> : null}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-6 gap-1">
              {outsideBets.slice(0, 6).map((b) => (
                <button key={b.key} onClick={() => place(b.key)}
                  className={cn('relative rounded-lg border py-2 text-[11px] font-semibold transition hover:brightness-125',
                    b.key === 'red' ? 'border-[#f97066]/40 bg-[#f97066]/15 text-[#f97066]'
                      : b.key === 'black' ? 'border-white/15 bg-white/[0.06] text-slate-200'
                        : 'border-white/10 bg-white/[0.03] text-slate-300')}>
                  {b.label}
                  {bets[b.key] ? <span className="num absolute -right-1 -top-1 rounded-full bg-[#8b5cf6] px-1 text-[9px] text-white">{bets[b.key]}</span> : null}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Pill tone="violet">Straight up 35:1</Pill>
              <Pill tone="teal">Dozens 2:1</Pill>
              <Pill>Even money 1:1</Pill>
            </div>
          </div>
        </div>
      </GameLayout>
    </>
  );
};

export default RouletteGame;
