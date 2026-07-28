import React, { useEffect, useState } from 'react';
import { useCasino } from '@/contexts/CasinoContext';
import { playRound, ensureSession } from '@/lib/engine';
import { GameLayout, StakeInput, FairnessStrip, ResultBanner, HistoryStrip } from './shared';
import { PrimaryButton, GhostButton, Pill } from '@/components/common/Ui';
import { fmtCredits } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = ['♠', '♥', '♦', '♣'];

const cardFor = (n: number) => ({ rank: RANKS[n % 13], suit: SUITS[Math.floor(n / 13) % 4] });

const handValue = (cards: number[]) => {
  let total = 0;
  let aces = 0;
  cards.forEach((c) => {
    const r = c % 13;
    if (r === 0) { aces += 1; total += 11; }
    else total += Math.min(10, r + 1);
  });
  while (total > 21 && aces > 0) { total -= 10; aces -= 1; }
  return total;
};

const Card: React.FC<{ n: number | null; hidden?: boolean; delay?: number }> = ({ n, hidden, delay = 0 }) => {
  if (hidden || n === null) {
    return <div className="h-24 w-16 shrink-0 rounded-xl border border-white/10 bg-[linear-gradient(135deg,#1a2030,#0d1018)] shadow-lg" aria-label="Face-down card" />;
  }
  const { rank, suit } = cardFor(n);
  const red = suit === '♥' || suit === '♦';
  return (
    <div
      className="animate-pop flex h-24 w-16 shrink-0 flex-col justify-between rounded-xl border border-white/20 bg-white p-1.5 shadow-xl"
      style={{ animationDelay: `${delay}ms` }}
      aria-label={`${rank} of ${suit}`}
    >
      <span className={cn('num text-sm font-bold', red ? 'text-[#e5484d]' : 'text-[#111]')}>{rank}</span>
      <span className={cn('self-end text-lg leading-none', red ? 'text-[#e5484d]' : 'text-[#111]')}>{suit}</span>
    </div>
  );
};

export const BlackjackGame: React.FC<{ gameTitle: string }> = ({ gameTitle }) => {
  const { wager, settle, trackMetric, nextNonce, clientSeed } = useCasino();
  const [stake, setStake] = useState(200);
  const [shoe, setShoe] = useState<number[]>([]);
  const [pos, setPos] = useState(0);
  const [player, setPlayer] = useState<number[]>([]);
  const [dealer, setDealer] = useState<number[]>([]);
  const [phase, setPhase] = useState<'idle' | 'player' | 'dealer' | 'done'>('idle');
  const [busy, setBusy] = useState(false);
  const [doubled, setDoubled] = useState(false);
  const [banner, setBanner] = useState<{ status: 'idle' | 'win' | 'loss'; text: string }>({ status: 'idle', text: '' });
  const [history, setHistory] = useState<{ label: string; win: boolean }[]>([]);
  const [hash, setHash] = useState('');
  const [source, setSource] = useState<'server' | 'local' | null>(null);
  const [nonce, setNonceLocal] = useState(0);
  const [stats, setStats] = useState({ wins: 0, losses: 0, pushes: 0 });

  useEffect(() => { ensureSession().then((s) => setHash(s.serverSeedHash)); }, []);

  const deal = async () => {
    if (!wager(stake, gameTitle)) return;
    setBusy(true);
    setDoubled(false);
    setBanner({ status: 'idle', text: '' });
    const n = nextNonce();
    setNonceLocal(n);
    try {
      const round = await playRound({ game: 'blackjack', nonce: n, clientSeed });
      const cards = (round.outcome.shoe as number[]) || [];
      setHash(round.serverSeedHash);
      setSource(round.source);
      setShoe(cards);
      const p = [cards[0], cards[2]];
      const d = [cards[1], cards[3]];
      setPlayer(p);
      setDealer(d);
      setPos(4);
      trackMetric('rounds_played', 1, gameTitle);

      if (handValue(p) === 21) {
        finish(p, d, cards, 4, stake, true);
      } else {
        setPhase('player');
      }
    } finally {
      setBusy(false);
    }
  };

  const hit = () => {
    const card = shoe[pos];
    const next = [...player, card];
    setPlayer(next);
    setPos(pos + 1);
    if (handValue(next) > 21) finish(next, dealer, shoe, pos + 1, doubled ? stake * 2 : stake);
  };

  const stand = () => finish(player, dealer, shoe, pos, doubled ? stake * 2 : stake);

  const double = () => {
    if (!wager(stake, gameTitle)) return;
    setDoubled(true);
    const card = shoe[pos];
    const next = [...player, card];
    setPlayer(next);
    setPos(pos + 1);
    finish(next, dealer, shoe, pos + 1, stake * 2);
  };

  const finish = (p: number[], d: number[], cards: number[], cursor: number, totalStake: number, playerBlackjack = false) => {
    setPhase('dealer');
    let dealerCards = [...d];
    let c = cursor;
    const pv = handValue(p);
    if (pv <= 21) {
      while (handValue(dealerCards) < 17 && c < cards.length) {
        dealerCards = [...dealerCards, cards[c]];
        c += 1;
      }
    }
    setDealer(dealerCards);
    setPos(c);
    const dv = handValue(dealerCards);

    let payout = 0;
    let text = '';
    let outcome: 'win' | 'loss' | 'push' = 'loss';

    if (playerBlackjack && dv !== 21) {
      payout = Math.round(totalStake * 2.5);
      text = `Blackjack! Paid 3:2 for ${fmtCredits(payout)} credits`;
      outcome = 'win';
    } else if (pv > 21) {
      text = `Bust with ${pv} — dealer takes the hand`;
    } else if (dv > 21) {
      payout = totalStake * 2;
      text = `Dealer busts with ${dv} — you win ${fmtCredits(payout)} credits`;
      outcome = 'win';
    } else if (pv > dv) {
      payout = totalStake * 2;
      text = `${pv} beats the dealer's ${dv} — you win ${fmtCredits(payout)} credits`;
      outcome = 'win';
    } else if (pv === dv) {
      payout = totalStake;
      text = `Push on ${pv} — your stake is returned`;
      outcome = 'push';
    } else {
      text = `Dealer's ${dv} beats your ${pv}`;
    }

    settle(payout, gameTitle, {
      game: gameTitle, engine: 'blackjack', stake: totalStake, payout,
      multiplier: payout / Math.max(1, totalStake), outcome: `Player ${pv} vs dealer ${dv}`,
      nonce, serverSeedHash: hash,
    });
    if (outcome === 'win') trackMetric('blackjack_wins');
    setStats((s) => ({
      wins: s.wins + (outcome === 'win' ? 1 : 0),
      losses: s.losses + (outcome === 'loss' ? 1 : 0),
      pushes: s.pushes + (outcome === 'push' ? 1 : 0),
    }));
    setHistory((h) => [{ label: outcome === 'win' ? 'Win' : outcome === 'push' ? 'Push' : 'Loss', win: outcome === 'win' }, ...h]);
    setBanner({ status: outcome === 'loss' ? 'loss' : 'win', text });
    setPhase('done');
  };

  const playerTotal = handValue(player);
  const dealerTotal = phase === 'player' ? handValue([dealer[0]]) : handValue(dealer);

  return (
    <GameLayout
      title="Pixel Blackjack"
      subtitle="Six-deck shoe · dealer stands on soft 17 · blackjack pays 3:2"
      controls={
        <>
          <StakeInput value={stake} onChange={setStake} disabled={phase === 'player' || phase === 'dealer'} />
          {phase === 'idle' || phase === 'done' ? (
            <PrimaryButton className="w-full" onClick={deal} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Deal new hand
            </PrimaryButton>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <PrimaryButton onClick={hit} disabled={phase !== 'player'}>Hit</PrimaryButton>
              <GhostButton onClick={stand} disabled={phase !== 'player'}>Stand</GhostButton>
              <GhostButton onClick={double} disabled={phase !== 'player' || player.length > 2}>Double</GhostButton>
              <GhostButton disabled title="Splitting requires a matching pair">Split</GhostButton>
            </div>
          )}
          <ResultBanner status={banner.status} text={banner.text} />
          <div className="rounded-xl border border-white/[0.06] bg-black/25 p-3 text-[11px] leading-relaxed text-slate-500">
            Table rules: six decks, dealer peeks for blackjack, dealer stands on all 17s, insurance offered on a dealer ace, maximum three splits.
          </div>
        </>
      }
      stats={
        <div className="space-y-2 text-xs">
          <div className="flex justify-between"><span className="text-slate-500">Hands won</span><span className="num text-[#32d583]">{stats.wins}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Hands lost</span><span className="num text-[#f97066]">{stats.losses}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Pushes</span><span className="num text-white">{stats.pushes}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Shoe penetration</span><span className="num text-white">{Math.round((pos / 40) * 100)}%</span></div>
          <p className="pt-2 font-semibold text-white">Hand history</p>
          <HistoryStrip items={history} />
        </div>
      }
      history={<div className="px-1"><FairnessStrip serverSeedHash={hash} nonce={nonce} source={source} /></div>}
    >
      <div className="space-y-6 rounded-2xl bg-[radial-gradient(ellipse_at_50%_0%,rgba(20,241,217,0.08),transparent_60%)] p-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <p className="text-xs uppercase tracking-wider text-slate-500">Dealer</p>
            {dealer.length > 0 && <Pill tone="slate">{dealerTotal}</Pill>}
          </div>
          <div className="flex gap-2">
            {dealer.length === 0 && <div className="h-24 w-16 rounded-xl border border-dashed border-white/10" />}
            {dealer.map((c, i) => (
              <Card key={i} n={c} hidden={phase === 'player' && i > 0} delay={i * 90} />
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center gap-2">
            <p className="text-xs uppercase tracking-wider text-slate-500">Your hand</p>
            {player.length > 0 && <Pill tone={playerTotal > 21 ? 'red' : playerTotal === 21 ? 'green' : 'violet'}>{playerTotal}</Pill>}
            {doubled && <Pill tone="amber">Doubled</Pill>}
          </div>
          <div className="flex gap-2">
            {player.length === 0 && <div className="h-24 w-16 rounded-xl border border-dashed border-white/10" />}
            {player.map((c, i) => <Card key={i} n={c} delay={i * 90} />)}
          </div>
        </div>
      </div>
    </GameLayout>
  );
};

export default BlackjackGame;
