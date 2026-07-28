import React, { useMemo, useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { games, providers, lobbyTabs, Volatility } from '@/data/games';
import { useCasino } from '@/contexts/CasinoContext';
import GameCard from '@/components/casino/GameCard';
import { Panel, Pill, EmptyState, PrimaryButton, Skeleton } from '@/components/common/Ui';
import { Search, SlidersHorizontal, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const sorts = [
  { key: 'popular', label: 'Most players' },
  { key: 'new', label: 'Newest' },
  { key: 'rtp', label: 'Highest RTP' },
  { key: 'az', label: 'A → Z' },
];

const categoryTitle: Record<string, string> = {
  featured: 'Featured games',
  originals: 'NovaVault Originals',
  slots: 'Slots',
  'table-games': 'Table games',
  new: 'New releases',
  favorites: 'Your favourites',
};

export const CasinoPage: React.FC = () => {
  const { category } = useParams();
  const { favorites, disabledGames, rounds } = useCasino();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState(category === 'table-games' ? 'table' : category || 'featured');
  const [provider, setProvider] = useState('all');
  const [volatility, setVolatility] = useState<'all' | Volatility>('all');
  const [sort, setSort] = useState('popular');
  const [visible, setVisible] = useState(16);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTab(category === 'table-games' ? 'table' : category || 'featured');
    setVisible(16);
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 420);
    return () => clearTimeout(t);
  }, [category]);

  const isFavoritesView = category === 'favorites';

  const filtered = useMemo(() => {
    let list = games.filter((g) => !disabledGames.includes(g.id));
    if (isFavoritesView) list = list.filter((g) => favorites.includes(g.slug));
    else {
      const def = lobbyTabs.find((t) => t.key === tab);
      if (def) list = list.filter(def.filter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((g) => g.title.toLowerCase().includes(q) || g.provider.toLowerCase().includes(q));
    }
    if (provider !== 'all') list = list.filter((g) => g.provider === provider);
    if (volatility !== 'all') list = list.filter((g) => g.volatility === volatility);
    switch (sort) {
      case 'new': list = [...list].sort((a, b) => a.releasedDaysAgo - b.releasedDaysAgo); break;
      case 'rtp': list = [...list].sort((a, b) => b.rtp - a.rtp); break;
      case 'az': list = [...list].sort((a, b) => a.title.localeCompare(b.title)); break;
      default: list = [...list].sort((a, b) => b.players - a.players);
    }
    return list;
  }, [tab, query, provider, volatility, sort, favorites, isFavoritesView, disabledGames]);

  const recentlyPlayed = useMemo(() => {
    const titles = Array.from(new Set(rounds.map((r) => r.game)));
    return games.filter((g) => titles.includes(g.title)).slice(0, 6);
  }, [rounds]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-white">
          {categoryTitle[category || 'featured'] || 'Casino lobby'}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {isFavoritesView
            ? 'Every title you have starred, in one place.'
            : '50 simulator titles across 12 categories. Six NovaVault Originals are fully playable with play credits.'}
        </p>
      </div>

      <Panel className="mb-5 p-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles and providers…"
              aria-label="Search games"
              className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={provider} onChange={(e) => setProvider(e.target.value)} aria-label="Filter by provider"
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-[#8b5cf6]">
              <option value="all">All providers</option>
              {providers.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <select value={volatility} onChange={(e) => setVolatility(e.target.value as Volatility | 'all')} aria-label="Filter by volatility"
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-[#8b5cf6]">
              <option value="all">All volatility</option>
              <option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option>
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort games"
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-[#8b5cf6]">
              {sorts.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
            <button
              onClick={() => { setQuery(''); setProvider('all'); setVolatility('all'); setSort('popular'); }}
              className="rounded-xl border border-white/10 px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5"
            >
              <SlidersHorizontal className="mr-1.5 inline h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>
      </Panel>

      {!isFavoritesView && (
        <div className="mb-5 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Game categories">
          {lobbyTabs.map((t) => (
            <button
              key={t.key} role="tab" aria-selected={tab === t.key}
              onClick={() => { setTab(t.key); setVisible(16); }}
              className={cn('shrink-0 rounded-xl border px-4 py-2 text-sm font-medium transition',
                tab === t.key ? 'border-[#8b5cf6] bg-[#8b5cf6]/20 text-white' : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-white')}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {recentlyPlayed.length > 0 && !isFavoritesView && (
        <div className="mb-8">
          <p className="mb-3 text-sm font-semibold text-white">Recently played</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {recentlyPlayed.map((g) => <GameCard key={g.id} game={g} compact />)}
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="aspect-[4/3]" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={isFavoritesView ? <Star className="h-6 w-6" /> : undefined}
          title={isFavoritesView ? 'No favourites yet' : `No games match “${query}”`}
          body={isFavoritesView
            ? 'Tap the heart on any game card to pin it here for quick access.'
            : 'Try a different title, clear the provider filter, or reset the search.'}
          action={<Link to="/casino"><PrimaryButton>Browse all games</PrimaryButton></Link>}
        />
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
            <span><span className="num">{filtered.length}</span> games</span>
            <Pill tone="teal">Play credits only</Pill>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.slice(0, visible).map((g) => <GameCard key={g.id} game={g} />)}
          </div>
          {visible < filtered.length && (
            <div className="mt-8 text-center">
              <PrimaryButton onClick={() => setVisible((v) => v + 16)}>Load more games</PrimaryButton>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CasinoPage;
