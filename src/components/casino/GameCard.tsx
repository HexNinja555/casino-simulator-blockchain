import React from 'react';
import { Link } from 'react-router-dom';
import { Game, categoryLabels } from '@/data/games';
import { useCasino } from '@/contexts/CasinoContext';
import { Pill } from '@/components/common/Ui';
import { Heart, Play, Users, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

export const GameCard: React.FC<{ game: Game; compact?: boolean }> = ({ game, compact }) => {
  const { favorites, toggleFavorite, disabledGames } = useCasino();
  const fav = favorites.includes(game.slug);
  const disabled = disabledGames.includes(game.id);

  return (
    <div className={cn('group relative', disabled && 'opacity-40 grayscale')}>
      <Link
        to={`/games/${game.slug}`}
        className="block overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d1018] transition duration-300 hover:-translate-y-1.5 hover:border-[#8b5cf6]/50 hover:shadow-[0_20px_50px_-20px_rgba(139,92,246,0.7)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8b5cf6]"
        aria-label={`${game.title} by ${game.provider}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[#131725]">
          <img
            src={game.image}
            alt={`${game.title} key art`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-[#07080d]/20 to-transparent" />
          <div className="absolute left-2 top-2 flex flex-wrap gap-1">
            {game.playable ? <Pill tone="teal">Playable</Pill> : <Pill>Preview</Pill>}
            {game.releasedDaysAgo <= 7 && <Pill tone="violet">New</Pill>}
          </div>
          <div className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-[#8b5cf6] shadow-[0_10px_30px_-8px_rgba(139,92,246,1)]">
              <Play className="h-5 w-5 fill-white text-white" />
            </span>
          </div>
          {!compact && (
            <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-slate-300 backdrop-blur">
              <Users className="h-3 w-3" /> <span className="num">{game.players.toLocaleString()}</span>
            </div>
          )}
          {game.trendingScore > 1800 && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-[#fdb022]/20 px-2 py-0.5 text-[10px] font-semibold text-[#fdb022] backdrop-blur">
              <Flame className="h-3 w-3" /> Hot
            </div>
          )}
        </div>
        <div className="p-3">
          <p className="truncate text-sm font-semibold text-white">{game.title}</p>
          <p className="truncate text-[11px] text-slate-500">{game.provider}</p>
          {!compact && (
            <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
              <span className="num">RTP {game.rtp}%</span>
              <span>{game.volatility} vol</span>
              <span className="truncate">{categoryLabels[game.category]}</span>
            </div>
          )}
        </div>
      </Link>
      <button
        onClick={(e) => { e.preventDefault(); toggleFavorite(game.slug); }}
        aria-label={fav ? `Remove ${game.title} from favourites` : `Add ${game.title} to favourites`}
        aria-pressed={fav}
        className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-lg bg-black/50 backdrop-blur transition hover:bg-black/70"
      >
        <Heart className={cn('h-4 w-4 transition', fav ? 'fill-[#f97066] text-[#f97066]' : 'text-white')} />
      </button>
    </div>
  );
};

export default GameCard;
