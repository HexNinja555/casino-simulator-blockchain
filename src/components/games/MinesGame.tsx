import React, { useEffect, useState } from 'react';
import { useCasino } from '@/contexts/CasinoContext';
import { playRound, ensureSession } from '@/lib/engine';
import { GameLayout, StakeInput, Stepper, FairnessStrip, ResultBanner, HistoryStrip } from './shared';
import { PrimaryButton, GhostButton, Confetti } from '@/components/common/Ui';
import { fmtCredits } from '@/lib/format';
import { minesMultiplier } from '@/lib/fairness';
import { Bomb, Gem, Shuffle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export const MinesGame: React.FC<{ gameTitle: string }> = ({ gameTitle }) => {
  const { wager, settle, trackMetric, nextNonce, clientSeed } = useCasino();
  const [stake, setStake] = useState(100);
  const [mines, setMines] = useState(3);
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [minePositions, setMinePositions] = useState<number[]>([]);
  const [exploded, setExploded] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ status: 'idle' | 'win' | 'loss'; text: string }>({ status: 'idle', text: '' });
  const [history, setHistory] = useState<{ label: string; win: boolean }[]>([]);
  const [hash, setHash] = useState('');
  const [commitment, setCommitment] = useState('');
  const [source, setSource] = useState<'server' | 'local' | null>(null);
  const [nonce, setNonceLocal] = useState(0);
  const [confetti, setConfetti] = useState(false);

  useEffect(() => { ensureSession().then((s) => setHash(s.serverSeedHash)); }, []);

  const currentMultiplier = minesMultiplier(mines, revealed.length);
  const nextMultiplier = minesMultiplier(mines, revealed.length + 1);
  const cashValue = Math.round(stake * currentMultiplier);

  const start = async () => {
    if (!wager(stake, gameTitle)) return;
    setBusy(true);
    setExploded(null);
    setRevealed([]);
    setBanner({ status: 'idle', text: '' });
    const n = nextNonce();
    setNonceLocal(n);
    try {
      const round = await playRound({ game: 'mines', nonce: n, clientSeed, params: { mines } });
      setMinePositions((round.outcome.minePositions as number[]) || []);
      setCommitment(String(round.outcome.commitment || ''));
      setHash(round.serverSeedHash);
      setSource(round.source);
      setActive(true);
      trackMetric('rounds_played', 1, gameTitle);
    } catch {
      toast.error('Could not start the round', { description: 'Your stake was returned.' });
    } finally {
      setBusy(false);
    }
  };

  const reveal = (i: number) => {
    if (!active || revealed.includes(i)) return;
    if (minePositions.includes(i)) {
      setExploded(i);
      setActive(false);
      settle(0, gameTitle, {
        game: gameTitle, engine: 'mines', stake, payout: 0, multiplier: 0,
        outcome: `Hit a mine after ${revealed.length} safe tiles`, nonce, serverSeedHash: hash,
      });
      setHistory((h) => [{ label: `${revealed.length} safe`, win: false }, ...h]);
      setBanner({ status: 'loss', text: `Mine on tile ${i + 1} after ${revealed.length} safe reveals. The full field is now shown.` });
      return;
    }
    const next = [...revealed, i];
    setRevealed(next);
    trackMetric('mines_safe_tiles');
    if (next.length === 25 - mines) cashOut(next.length);
  };

  const randomTile = () => {
    const options = Array.from({ length: 25 }, (_, i) => i).filter((i) => !revealed.includes(i));
    if (!options.length) return;
    reveal(options[Math.floor(Math.random() * options.length)]);
  };

  const cashOut = (count = revealed.length) => {
    if (!active || count === 0) return;
    const mult = minesMultiplier(mines, count);
    const payout = Math.round(stake * mult);
    settle(payout, gameTitle, {
      game: gameTitle, engine: 'mines', stake, payout, multiplier: mult,
      outcome: `Cashed out at ${mult.toFixed(2)}x with ${count} safe tiles`, nonce, serverSeedHash: hash,
    });
    setActive(false);
    setHistory((h) => [{ label: `${mult.toFixed(2)}x`, win: true }, ...h]);
    setBanner({ status: 'win', text: `Cashed out ${fmtCredits(payout)} credits at ${mult.toFixed(2)}x` });
    if (mult >= 3) { setConfetti(true); setTimeout(() => setConfetti(false), 2200); }
  };

  return (
    <>
      <Confetti show={confetti} />
      <GameLayout
        title="Turbo Mines"
        subtitle="5×5 field · mine positions committed before the first reveal"
        controls={
          <>
            <StakeInput value={stake} onChange={setStake} disabled={active} />
            <Stepper label="Mines" value={mines} min={1} max={24} onChange={setMines} disabled={active} />
            <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
              <div className="rounded-lg bg-black/30 p-2"><p className="text-slate-500">Current</p><p className="num font-bold text-white">{currentMultiplier.toFixed(2)}x</p></div>
              <div className="rounded-lg bg-black/30 p-2"><p className="text-slate-500">Next tile</p><p className="num font-bold text-[#14f1d9]">{nextMultiplier.toFixed(2)}x</p></div>
            </div>
            {!active ? (
              <PrimaryButton className="w-full" onClick={start} disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Start game
              </PrimaryButton>
            ) : (
              <>
                <PrimaryButton className="w-full" onClick={() => cashOut()} disabled={revealed.length === 0}>
                  Cash out {fmtCredits(cashValue)}
                </PrimaryButton>
                <GhostButton className="w-full py-2 text-xs" onClick={randomTile}><Shuffle className="h-3.5 w-3.5" /> Pick random tile</GhostButton>
              </>
            )}
            <ResultBanner status={banner.status} text={banner.text} />
          </>
        }
        stats={
          <div className="space-y-2 text-xs">
            <div className="flex justify-between"><span className="text-slate-500">Safe tiles</span><span className="num text-white">{revealed.length}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Commitment</span><span className="num truncate text-slate-400" style={{ maxWidth: 120 }}>{commitment ? commitment.slice(0, 14) + '…' : '—'}</span></div>
            <p className="pt-2 font-semibold text-white">Game history</p>
            <HistoryStrip items={history} />
          </div>
        }
        history={<div className="px-1"><FairnessStrip serverSeedHash={hash} nonce={nonce} source={source} /></div>}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-2">
          {Array.from({ length: 25 }, (_, i) => {
            const isRevealed = revealed.includes(i);
            const isMine = minePositions.includes(i);
            const showMine = (!active && minePositions.length > 0 && isMine) || exploded === i;
            return (
              <button
                key={i}
                onClick={() => reveal(i)}
                disabled={!active || isRevealed}
                aria-label={`Tile ${i + 1}${isRevealed ? ' revealed safe' : ''}`}
                className={cn(
                  'aspect-square rounded-xl border text-center transition duration-200',
                  isRevealed && 'animate-pop border-[#32d583]/50 bg-[#32d583]/15',
                  showMine && 'animate-pop border-[#f97066]/60 bg-[#f97066]/20',
                  !isRevealed && !showMine && 'border-white/[0.08] bg-white/[0.04] hover:-translate-y-0.5 hover:border-[#8b5cf6]/50 hover:bg-white/[0.08]',
                  !active && !isRevealed && !showMine && 'opacity-50',
                )}
              >
                {isRevealed && <Gem className="mx-auto h-5 w-5 text-[#32d583]" />}
                {showMine && <Bomb className="mx-auto h-5 w-5 text-[#f97066]" />}
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-center text-[11px] text-slate-500">
          {active ? 'Reveal tiles to grow the multiplier, then cash out before you hit a mine.' : 'Set your stake and mine count, then start a game.'}
        </p>
      </GameLayout>
    </>
  );
};

export default MinesGame;
