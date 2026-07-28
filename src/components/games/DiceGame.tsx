import React, { useEffect, useMemo, useState } from 'react';
import { useCasino } from '@/contexts/CasinoContext';
import { playRound, ensureSession } from '@/lib/engine';
import { GameLayout, StakeInput, FairnessStrip, ResultBanner, HistoryStrip } from './shared';
import { PrimaryButton, GhostButton } from '@/components/common/Ui';
import { fmtCredits } from '@/lib/format';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export const DiceGame: React.FC<{ gameTitle: string }> = ({ gameTitle }) => {
  const { wager, settle, trackMetric, nextNonce, clientSeed } = useCasino();
  const [stake, setStake] = useState(100);
  const [target, setTarget] = useState(50);
  const [mode, setMode] = useState<'under' | 'over'>('under');
  const [rolling, setRolling] = useState(false);
  const [roll, setRoll] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ status: 'idle' | 'win' | 'loss'; text: string }>({ status: 'idle', text: '' });
  const [history, setHistory] = useState<{ label: string; win: boolean }[]>([]);
  const [hash, setHash] = useState('');
  const [source, setSource] = useState<'server' | 'local' | null>(null);
  const [nonce, setNonceLocal] = useState(0);
  const [auto, setAuto] = useState(false);
  const [autoLeft, setAutoLeft] = useState(0);
  const [profit, setProfit] = useState(0);

  useEffect(() => { ensureSession().then((s) => setHash(s.serverSeedHash)); }, []);

  const chance = mode === 'under' ? target : 100 - target;
  const multiplier = useMemo(() => Math.max(1.01, Math.floor((99 / Math.max(0.01, chance)) * 10000) / 10000), [chance]);
  const profitOnWin = stake * multiplier - stake;

  const doRoll = async () => {
    if (!wager(stake, gameTitle)) { setAuto(false); return; }
    setRolling(true);
    const n = nextNonce();
    setNonceLocal(n);
    try {
      const round = await playRound({ game: 'dice', nonce: n, clientSeed });
      const value = Number(round.outcome.roll ?? 0);
      setHash(round.serverSeedHash);
      setSource(round.source);
      await new Promise((r) => setTimeout(r, 320));
      const win = mode === 'under' ? value < target : value > target;
      const payout = win ? Math.round(stake * multiplier) : 0;
      setRoll(value);
      settle(payout, gameTitle, {
        game: gameTitle, engine: 'dice', stake, payout, multiplier: win ? multiplier : 0,
        outcome: `Rolled ${value.toFixed(2)} · ${mode} ${target}`, nonce: n, serverSeedHash: round.serverSeedHash,
      });
      trackMetric('rounds_played', 1, gameTitle);
      trackMetric('dice_rounds');
      setProfit((p) => p + (payout - stake));
      setHistory((h) => [{ label: value.toFixed(2), win }, ...h]);
      setBanner(win
        ? { status: 'win', text: `Rolled ${value.toFixed(2)} — won ${fmtCredits(payout)} credits at ${multiplier.toFixed(2)}x` }
        : { status: 'loss', text: `Rolled ${value.toFixed(2)} — outside your ${mode === 'under' ? 'roll under' : 'roll over'} window` });
    } catch {
      toast.error('Round failed', { description: 'The stake was returned to your balance.' });
    } finally {
      setRolling(false);
    }
  };

  useEffect(() => {
    if (!auto || autoLeft <= 0) { if (autoLeft <= 0) setAuto(false); return; }
    const t = setTimeout(async () => {
      await doRoll();
      setAutoLeft((n) => n - 1);
    }, 620);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, autoLeft]);

  return (
    <GameLayout
      title="Phantom Dice"
      subtitle="Adjustable target · instant rounds · 1% house edge"
      controls={
        <>
          <StakeInput value={stake} onChange={setStake} disabled={rolling} />
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setMode('under')} className={cn('rounded-xl border py-2 text-xs font-semibold transition', mode === 'under' ? 'border-[#8b5cf6] bg-[#8b5cf6]/20 text-white' : 'border-white/10 text-slate-400')}>Roll under</button>
            <button onClick={() => setMode('over')} className={cn('rounded-xl border py-2 text-xs font-semibold transition', mode === 'over' ? 'border-[#8b5cf6] bg-[#8b5cf6]/20 text-white' : 'border-white/10 text-slate-400')}>Roll over</button>
          </div>
          <div>
            <div className="mb-1.5 flex justify-between text-xs text-slate-400">
              <label htmlFor="target">Target</label><span className="num text-white">{target.toFixed(0)}</span>
            </div>
            <input id="target" type="range" min={2} max={98} value={target} onChange={(e) => setTarget(Number(e.target.value))}
              className="w-full accent-[#14f1d9]" disabled={rolling} />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
            <div className="rounded-lg bg-black/30 p-2"><p className="text-slate-500">Multiplier</p><p className="num font-bold text-white">{multiplier.toFixed(4)}x</p></div>
            <div className="rounded-lg bg-black/30 p-2"><p className="text-slate-500">Win chance</p><p className="num font-bold text-[#14f1d9]">{chance.toFixed(2)}%</p></div>
            <div className="rounded-lg bg-black/30 p-2"><p className="text-slate-500">Profit</p><p className="num font-bold text-[#32d583]">{fmtCredits(profitOnWin)}</p></div>
          </div>
          <PrimaryButton className="w-full" onClick={doRoll} disabled={rolling || auto}>
            {rolling ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Roll dice
          </PrimaryButton>
          <div className="grid grid-cols-2 gap-2">
            <GhostButton className="py-2 text-xs" disabled={auto} onClick={() => { setAutoLeft(10); setAuto(true); }}>Auto ×10</GhostButton>
            <GhostButton className="py-2 text-xs" onClick={() => { setAuto(false); setAutoLeft(0); }}>Stop auto</GhostButton>
          </div>
          <ResultBanner status={banner.status} text={banner.text} />
        </>
      }
      stats={
        <div className="space-y-2 text-xs">
          <div className="flex justify-between"><span className="text-slate-500">Session profit</span><span className={cn('num font-semibold', profit >= 0 ? 'text-[#32d583]' : 'text-[#f97066]')}>{fmtCredits(profit)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Rounds</span><span className="num text-white">{history.length}</span></div>
          <p className="pt-2 font-semibold text-white">Roll history</p>
          <HistoryStrip items={history} />
        </div>
      }
      history={<div className="px-1"><FairnessStrip serverSeedHash={hash} nonce={nonce} source={source} /></div>}
    >
      <div className="space-y-6 py-4">
        <div className="text-center">
          <p className="text-xs uppercase tracking-wider text-slate-500">Last roll</p>
          <p className={cn('num text-6xl font-bold transition', roll === null ? 'text-slate-700' : banner.status === 'win' ? 'text-[#32d583]' : 'text-[#f97066]')}>
            {roll === null ? '00.00' : roll.toFixed(2)}
          </p>
        </div>
        <div className="relative h-14">
          <div className="absolute inset-x-0 top-5 h-3 overflow-hidden rounded-full bg-[#f97066]/25">
            <div
              className="h-full bg-[#32d583]/50"
              style={mode === 'under'
                ? { width: `${target}%` }
                : { width: `${100 - target}%`, marginLeft: `${target}%` }}
            />
          </div>
          <div className="absolute top-1.5 h-10 w-1 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]" style={{ left: `calc(${target}% - 2px)` }} />
          {roll !== null && (
            <div className="animate-pop absolute -top-1 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-xl border border-white/20 bg-[#0d1018] text-[10px] font-bold text-white"
              style={{ left: `${roll}%` }}>
              {roll.toFixed(0)}
            </div>
          )}
          <div className="num absolute inset-x-0 bottom-0 flex justify-between text-[10px] text-slate-600">
            <span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-black/25 p-3 text-[11px] leading-relaxed text-slate-500">
          Every roll derives from HMAC(server seed, client seed : nonce). The multiplier is 99 ÷ win chance, giving a constant 1% house edge you can verify on the fairness page.
        </div>
      </div>
    </GameLayout>
  );
};

export default DiceGame;
