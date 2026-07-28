import React, { useEffect, useState } from 'react';
import { useCasino } from '@/contexts/CasinoContext';
import { playRound, ensureSession } from '@/lib/engine';
import { GameLayout, StakeInput, FairnessStrip, ResultBanner, HistoryStrip } from './shared';
import { PrimaryButton } from '@/components/common/Ui';
import { plinkoMultipliers } from '@/lib/fairness';
import { fmtCredits } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

const rowOptions = [8, 12, 16];
const riskOptions: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high'];

export const PlinkoGame: React.FC<{ gameTitle: string }> = ({ gameTitle }) => {
  const { wager, settle, trackMetric, nextNonce, clientSeed } = useCasino();
  const [stake, setStake] = useState(100);
  const [rows, setRows] = useState<8 | 12 | 16>(12);
  const [risk, setRisk] = useState<'low' | 'medium' | 'high'>('medium');
  const [dropping, setDropping] = useState(false);
  const [ballPath, setBallPath] = useState<number[] | null>(null);
  const [ballStep, setBallStep] = useState(0);
  const [landed, setLanded] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ status: 'idle' | 'win' | 'loss'; text: string }>({ status: 'idle', text: '' });
  const [history, setHistory] = useState<{ label: string; win: boolean }[]>([]);
  const [hash, setHash] = useState('');
  const [source, setSource] = useState<'server' | 'local' | null>(null);
  const [nonce, setNonceLocal] = useState(0);
  const [profit, setProfit] = useState(0);

  useEffect(() => { ensureSession().then((s) => setHash(s.serverSeedHash)); }, []);

  const multipliers = plinkoMultipliers[rows][risk];

  const drop = async () => {
    if (!wager(stake, gameTitle)) return;
    setDropping(true);
    setLanded(null);
    setBanner({ status: 'idle', text: '' });
    const n = nextNonce();
    setNonceLocal(n);
    try {
      const round = await playRound({ game: 'plinko', nonce: n, clientSeed, params: { rows } });
      const path = (round.outcome.path as number[]) || [];
      const slot = path.reduce((a, b) => a + b, 0);
      setHash(round.serverSeedHash);
      setSource(round.source);
      setBallPath(path);

      for (let i = 0; i <= path.length; i++) {
        setBallStep(i);
        // eslint-disable-next-line no-await-in-loop
        await new Promise((r) => setTimeout(r, 90));
      }

      const mult = multipliers[slot] ?? 0;
      const payout = Math.round(stake * mult);
      setLanded(slot);
      settle(payout, gameTitle, {
        game: gameTitle, engine: 'plinko', stake, payout, multiplier: mult,
        outcome: `Landed in slot ${slot + 1} at ${mult}x`, nonce, serverSeedHash: round.serverSeedHash,
      });
      trackMetric('rounds_played', 1, gameTitle);
      trackMetric('plinko_drops');
      setProfit((p) => p + payout - stake);
      setHistory((h) => [{ label: `${mult}x`, win: mult >= 1 }, ...h]);
      setBanner(mult >= 1
        ? { status: 'win', text: `Landed on ${mult}x for ${fmtCredits(payout)} credits` }
        : { status: 'loss', text: `Landed on ${mult}x — returned ${fmtCredits(payout)} of a ${fmtCredits(stake)} stake` });
    } finally {
      setDropping(false);
    }
  };

  const ballX = ballPath ? ballPath.slice(0, ballStep).reduce((a, b) => a + b, 0) - ballStep / 2 : 0;

  return (
    <GameLayout
      title="Solar Plinko"
      subtitle="8, 12 or 16 rows · three risk profiles · server-resolved landing slot"
      controls={
        <>
          <StakeInput value={stake} onChange={setStake} disabled={dropping} />
          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-400">Rows</p>
            <div className="grid grid-cols-3 gap-1.5">
              {rowOptions.map((r) => (
                <button key={r} onClick={() => setRows(r as 8 | 12 | 16)} disabled={dropping}
                  className={cn('num rounded-lg border py-2 text-xs font-bold transition',
                    rows === r ? 'border-[#8b5cf6] bg-[#8b5cf6]/20 text-white' : 'border-white/10 text-slate-400 hover:bg-white/5')}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-400">Risk</p>
            <div className="grid grid-cols-3 gap-1.5">
              {riskOptions.map((r) => (
                <button key={r} onClick={() => setRisk(r)} disabled={dropping}
                  className={cn('rounded-lg border py-2 text-xs font-semibold capitalize transition',
                    risk === r ? 'border-[#14f1d9] bg-[#14f1d9]/15 text-[#14f1d9]' : 'border-white/10 text-slate-400 hover:bg-white/5')}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <PrimaryButton className="w-full" onClick={drop} disabled={dropping}>
            {dropping ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Drop chip
          </PrimaryButton>
          <ResultBanner status={banner.status} text={banner.text} />
        </>
      }
      stats={
        <div className="space-y-2 text-xs">
          <div className="flex justify-between"><span className="text-slate-500">Session profit</span>
            <span className={cn('num font-semibold', profit >= 0 ? 'text-[#32d583]' : 'text-[#f97066]')}>{fmtCredits(profit)}</span></div>
          <p className="pt-2 font-semibold text-white">Drop history</p>
          <HistoryStrip items={history} />
        </div>
      }
      history={<div className="px-1"><FairnessStrip serverSeedHash={hash} nonce={nonce} source={source} /></div>}
    >
      <div className="mx-auto max-w-lg">
        <div className="relative rounded-2xl bg-[radial-gradient(circle_at_50%_0%,rgba(139,92,246,0.18),transparent_60%)] px-4 py-5">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="flex justify-center gap-2" style={{ marginBottom: 6 }}>
              {Array.from({ length: r + 2 }).map((__, c) => (
                <span key={c} className={cn('h-1.5 w-1.5 rounded-full transition',
                  ballPath && ballStep === r + 1 && c === ballPath.slice(0, r + 1).reduce((a, b) => a + b, 0)
                    ? 'bg-[#14f1d9] shadow-[0_0_10px_#14f1d9]' : 'bg-white/20')} />
              ))}
            </div>
          ))}
          {ballPath && (
            <div
              className="absolute h-3 w-3 rounded-full bg-gradient-to-br from-[#fdb022] to-[#f97066] shadow-[0_0_14px_rgba(253,176,34,0.9)] transition-all duration-100"
              style={{
                top: `${12 + ballStep * (rows === 8 ? 20 : rows === 12 ? 15 : 12)}px`,
                left: `calc(50% + ${ballX * 10}px)`,
              }}
              aria-hidden="true"
            />
          )}
        </div>
        <div className="mt-3 flex gap-1 overflow-x-auto pb-1">
          {multipliers.map((m, i) => (
            <span key={i}
              className={cn('num flex-1 rounded-lg py-1.5 text-center text-[10px] font-bold transition',
                landed === i ? 'animate-pop bg-[#8b5cf6] text-white' :
                  m >= 10 ? 'bg-[#f97066]/20 text-[#f97066]' :
                    m >= 1.5 ? 'bg-[#fdb022]/15 text-[#fdb022]' : 'bg-white/[0.05] text-slate-400')}>
              {m}x
            </span>
          ))}
        </div>
        <p className="mt-3 text-center text-[11px] text-slate-500" role="status" aria-live="polite">
          {landed !== null ? `Chip landed in slot ${landed + 1} paying ${multipliers[landed]}x.` : 'Choose rows and risk, then drop a chip.'}
        </p>
      </div>
    </GameLayout>
  );
};

export default PlinkoGame;
