import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { games } from '@/data/games';
import { Search, Zap } from 'lucide-react';
import { Pill } from '@/components/common/Ui';

export const SearchDialog: React.FC<{ open: boolean; onOpenChange: (v: boolean) => void }> = ({ open, onOpenChange }) => {
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    if (!q.trim()) return games.slice(0, 8);
    const t = q.toLowerCase();
    return games.filter((g) => g.title.toLowerCase().includes(t) || g.provider.toLowerCase().includes(t)).slice(0, 10);
  }, [q]);

  const go = (slug: string) => { onOpenChange(false); setQ(''); navigate(`/games/${slug}`); };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl border-white/10 bg-[#0d1018] p-0 text-white">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-slate-500" />
          <input
            autoFocus value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search 50 simulator games and providers…"
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
            aria-label="Search games"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-slate-500">No games match “{q}”. Try a different title or provider.</p>
          )}
          {results.map((g) => (
            <button key={g.id} onClick={() => go(g.slug)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[0.05]">
              <img src={g.image} alt="" className="h-10 w-14 rounded-lg object-cover" loading="lazy" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-white">{g.title}</span>
                <span className="block truncate text-xs text-slate-500">{g.provider}</span>
              </span>
              {g.playable ? <Pill tone="teal"><Zap className="h-3 w-3" /> Playable</Pill> : <Pill>Preview</Pill>}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SearchDialog;
