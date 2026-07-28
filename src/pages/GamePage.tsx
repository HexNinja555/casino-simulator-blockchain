import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { getGame, games } from '@/data/games';
import { useCasino } from '@/contexts/CasinoContext';
import { Panel, Pill, EmptyState, PrimaryButton, SectionHeading } from '@/components/common/Ui';
import GameCard from '@/components/casino/GameCard';
import RouletteGame from '@/components/games/RouletteGame';
import BlackjackGame from '@/components/games/BlackjackGame';
import DiceGame from '@/components/games/DiceGame';
import MinesGame from '@/components/games/MinesGame';
import CrashGame from '@/components/games/CrashGame';
import PlinkoGame from '@/components/games/PlinkoGame';
import { ChevronRight, Heart, Users, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export const GamePage: React.FC = () => {
  const { slug = '' } = useParams();
  const game = getGame(slug);
  const { favorites, toggleFavorite, canPlay, rounds } = useCasino();

  if (!game) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Game not found"
          body="That title is not part of the simulator catalogue. Browse the lobby to find another game."
          action={<Link to="/casino"><PrimaryButton>Back to the lobby</PrimaryButton></Link>}
        />
      </div>
    );
  }

  const fav = favorites.includes(game.slug);
  const related = games.filter((g) => g.id !== game.id && g.categories.some((c) => game.categories.includes(c))).slice(0, 6);
  const myRounds = rounds.filter((r) => r.game === game.title).slice(0, 8);

  const renderEngine = () => {
    switch (game.engine) {
      case 'roulette': return <RouletteGame gameTitle={game.title} />;
      case 'blackjack': return <BlackjackGame gameTitle={game.title} />;
      case 'dice': return <DiceGame gameTitle={game.title} />;
      case 'mines': return <MinesGame gameTitle={game.title} />;
      case 'crash': return <CrashGame gameTitle={game.title} />;
      case 'plinko': return <PlinkoGame gameTitle={game.title} />;
      default: return null;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-white">Home</Link><ChevronRight className="h-3 w-3" />
        <Link to="/casino" className="hover:text-white">Casino</Link><ChevronRight className="h-3 w-3" />
        <span className="text-slate-300">{game.title}</span>
      </nav>

      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img src={game.image} alt="" className="h-16 w-24 rounded-xl object-cover" />
          <div>
            <h1 className="font-display text-2xl font-bold text-white">{game.title}</h1>
            <p className="text-sm text-slate-500">{game.provider}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <Pill tone="teal">RTP {game.rtp}%</Pill>
              <Pill>{game.volatility} volatility</Pill>
              <Pill tone="violet">Max {game.maxMultiplier}</Pill>
              <Pill><Users className="h-3 w-3" /> {game.players.toLocaleString()}</Pill>
            </div>
          </div>
        </div>
        <button
          onClick={() => toggleFavorite(game.slug)}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/5"
          aria-pressed={fav}
        >
          <Heart className={cn('h-4 w-4', fav && 'fill-[#f97066] text-[#f97066]')} />
          {fav ? 'Favourited' : 'Add to favourites'}
        </button>
      </div>

      {!canPlay.ok && (
        <div className="mb-4 rounded-2xl border border-[#fdb022]/30 bg-[#fdb022]/[0.08] p-4 text-sm text-[#fdd08a]">
          <strong>Play paused.</strong> {canPlay.reason} You can adjust this in <Link to="/responsible-play" className="underline">responsible play settings</Link>.
        </div>
      )}

      {game.playable ? (
        renderEngine()
      ) : (
        <Panel className="p-6">
          <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
            <div className="overflow-hidden rounded-2xl">
              <img src={game.image} alt={`${game.title} key art`} className="h-64 w-full object-cover" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">Catalogue preview</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{game.description}</p>
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-white/10 bg-black/25 p-3 text-xs leading-relaxed text-slate-400">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14f1d9]" />
                This title is a catalogue entry demonstrating how a licensed operator would surface certified third-party
                content. Only NovaVault Originals are playable in the simulator. Try one of the six originals below.
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/casino/originals"><PrimaryButton>Play an original</PrimaryButton></Link>
              </div>
            </div>
          </div>
        </Panel>
      )}

      {myRounds.length > 0 && (
        <Panel className="mt-6 p-4">
          <p className="mb-3 font-display text-sm font-semibold text-white">Your recent rounds on {game.title}</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-500">
                <tr><th className="py-2">Outcome</th><th>Stake</th><th>Payout</th><th>Multiplier</th><th className="hidden sm:table-cell">Nonce</th></tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {myRounds.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 text-slate-300">{r.outcome}</td>
                    <td className="num text-slate-400">{r.stake}</td>
                    <td className={cn('num', r.payout > 0 ? 'text-[#32d583]' : 'text-slate-500')}>{r.payout}</td>
                    <td className="num text-slate-400">{r.multiplier.toFixed(2)}x</td>
                    <td className="num hidden text-slate-600 sm:table-cell">{r.nonce}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <div className="mt-10">
        <SectionHeading title="Players also opened" subtitle="Related titles from the same categories." action={{ label: 'All games', to: '/casino' }} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {related.map((g) => <GameCard key={g.id} game={g} compact />)}
        </div>
      </div>
    </div>
  );
};

export default GamePage;
