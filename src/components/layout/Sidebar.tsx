import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useUi } from '@/contexts/UiContext';
import { useCasino } from '@/contexts/CasinoContext';
import {
  Home, Dices, Sparkles, Spade, Layers, Star, Gift, Trophy, Crown, Target,
  BarChart3, LifeBuoy, HeartHandshake, PanelLeftClose, PanelLeftOpen, Shield, Zap, ScrollText,
} from 'lucide-react';

const groups: { label: string; items: { to: string; label: string; icon: React.ElementType }[] }[] = [
  {
    label: 'Play',
    items: [
      { to: '/', label: 'Home', icon: Home },
      { to: '/casino', label: 'Casino', icon: Dices },
      { to: '/casino/originals', label: 'Originals', icon: Zap },
      { to: '/casino/slots', label: 'Slots', icon: Sparkles },
      { to: '/casino/table-games', label: 'Table Games', icon: Spade },
      { to: '/casino/new', label: 'New Games', icon: Layers },
      { to: '/casino/favorites', label: 'Favorites', icon: Star },
    ],
  },
  {
    label: 'Rewards',
    items: [
      { to: '/promotions', label: 'Promotions', icon: Gift },
      { to: '/rewards', label: 'Rewards', icon: Trophy },
      { to: '/vip', label: 'VIP Club', icon: Crown },
      { to: '/missions', label: 'Missions', icon: Target },
      { to: '/leaderboards', label: 'Leaderboards', icon: BarChart3 },
      { to: '/tournaments', label: 'Tournaments', icon: Trophy },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/wallet', label: 'Wallet', icon: Shield },
      { to: '/transactions', label: 'Transactions', icon: ScrollText },
      { to: '/fairness', label: 'Fairness', icon: Shield },
      { to: '/responsible-play', label: 'Responsible Play', icon: HeartHandshake },
      { to: '/support', label: 'Support', icon: LifeBuoy },
    ],
  },
];

export const Sidebar: React.FC = () => {
  const { sidebarCollapsed, toggleSidebar } = useUi();
  const { favorites } = useCasino();

  return (
    <aside
      className={cn(
        'sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 flex-col border-r border-white/[0.06] bg-[#080a10]/90 backdrop-blur-xl transition-all duration-300 lg:flex',
        sidebarCollapsed ? 'w-[74px]' : 'w-60',
      )}
      aria-label="Primary"
    >
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.label}>
            {!sidebarCollapsed && (
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">{group.label}</p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    title={item.label}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                        isActive
                          ? 'bg-gradient-to-r from-[#8b5cf6]/25 to-transparent text-white shadow-[inset_0_0_0_1px_rgba(139,92,246,0.3)]'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-white',
                      )
                    }
                  >
                    <item.icon className="h-[18px] w-[18px] shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    {!sidebarCollapsed && item.label === 'Favorites' && favorites.length > 0 && (
                      <span className="num ml-auto rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300">{favorites.length}</span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <button
        onClick={toggleSidebar}
        className="flex items-center gap-2 border-t border-white/[0.06] px-5 py-3 text-xs font-medium text-slate-500 transition hover:text-white"
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <><PanelLeftClose className="h-4 w-4" /> Collapse</>}
      </button>
    </aside>
  );
};

export default Sidebar;
