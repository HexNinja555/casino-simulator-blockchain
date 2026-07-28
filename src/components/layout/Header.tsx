import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCasino } from '@/contexts/CasinoContext';
import { useUi } from '@/contexts/UiContext';
import { CountUp, DemoBadge, Pill } from '@/components/common/Ui';
import { shortAddress, relativeTime } from '@/lib/format';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Search, Bell, Wallet, Plus, Menu, User, Settings, HeartHandshake, LogOut, LayoutDashboard, Coins, ChevronRight, Cloud, CloudOff,
} from 'lucide-react';

const mobileLinks = [
  ['/casino', 'Casino'], ['/casino/originals', 'Originals'], ['/promotions', 'Promotions'],
  ['/rewards', 'Rewards'], ['/missions', 'Missions'], ['/vip', 'VIP Club'],
  ['/leaderboards', 'Leaderboards'], ['/tournaments', 'Tournaments'], ['/wallet', 'Wallet'],
  ['/transactions', 'Transactions'], ['/fairness', 'Fairness'], ['/responsible-play', 'Responsible Play'],
  ['/support', 'Support'], ['/admin', 'Admin simulator'],
];

export const Header: React.FC = () => {
  const {
    credits, bonus, devnetSol, wallet, notifications, unreadCount, markNotificationsRead,
    tier, prefs, signedIn, signOut,
  } = useCasino();
  const { openWallet, openCashier, openSearch } = useUi();
  const navigate = useNavigate();
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#07080d]/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-3 sm:px-5">
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <button className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-slate-300 lg:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 border-white/10 bg-[#0b0d14] p-0 text-white">
            <div className="border-b border-white/10 px-5 py-4">
              <p className="font-display text-lg font-bold">NovaVault</p>
              <DemoBadge className="mt-2" />
            </div>
            <nav className="space-y-1 p-3">
              {mobileLinks.map(([to, label]) => (
                <Link key={to} to={to} onClick={() => setSheetOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/[0.05] hover:text-white">
                  {label} <ChevronRight className="h-4 w-4 text-slate-600" />
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex items-center gap-2.5">
          <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#8b5cf6] via-[#6d28d9] to-[#14f1d9]">
            <span className="absolute inset-[2px] rounded-[10px] bg-[#07080d]" />
            <span className="relative font-display text-sm font-bold text-white">N</span>
          </span>
          <span className="hidden font-display text-lg font-bold tracking-tight text-white sm:block">
            Nova<span className="text-[#14f1d9]">Vault</span>
          </span>
        </Link>

        <DemoBadge className="hidden xl:inline-flex" />

        <button
          onClick={openSearch}
          className="ml-auto flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-400 transition hover:border-white/20 hover:text-white md:w-64"
          aria-label="Search games"
        >
          <Search className="h-4 w-4" />
          <span className="hidden md:inline">Search games…</span>
          <kbd className="num ml-auto hidden rounded border border-white/10 px-1.5 text-[10px] text-slate-500 md:inline">/</kbd>
        </button>

        <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 sm:flex">
          <Coins className="h-4 w-4 text-[#fdb022]" />
          <div className="leading-tight">
            <CountUp value={credits + bonus} className="block text-sm font-bold text-white" />
            <span className="block text-[10px] uppercase tracking-wider text-slate-500">credits</span>
          </div>
          <span className="mx-1 h-6 w-px bg-white/10" />
          <div className="leading-tight">
            <span className="num block text-sm font-bold text-[#14f1d9]">{devnetSol.toFixed(3)}</span>
            <span className="block text-[10px] uppercase tracking-wider text-slate-500">devSOL</span>
          </div>
        </div>

        <button
          onClick={() => openCashier('demo')}
          className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white shadow-[0_8px_24px_-8px_rgba(139,92,246,0.9)] transition hover:brightness-110"
          aria-label="Open cashier"
        >
          <Plus className="h-5 w-5" />
        </button>

        <button
          onClick={openWallet}
          className="hidden items-center gap-2 rounded-xl border border-[#14f1d9]/30 bg-[#14f1d9]/10 px-3 py-2 text-sm font-semibold text-[#14f1d9] transition hover:bg-[#14f1d9]/20 sm:flex"
        >
          <Wallet className="h-4 w-4" />
          <span className="num">{wallet.connected ? shortAddress(wallet.address || '', 3) : 'Connect'}</span>
        </button>

        <Popover>
          <PopoverTrigger asChild>
            <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-slate-300 transition hover:text-white" aria-label={`Notifications (${unreadCount} unread)`}>
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="num absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#f97066] px-1 text-[10px] font-bold text-white">{unreadCount}</span>
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 border-white/10 bg-[#0d1018] p-0 text-white">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <p className="font-display text-sm font-semibold">Notifications</p>
              <button onClick={() => markNotificationsRead()} className="text-xs text-[#14f1d9] hover:underline">Mark all read</button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-500">No notifications yet.</p>}
              {notifications.slice(0, 12).map((n) => (
                <button
                  key={n.id}
                  onClick={() => { markNotificationsRead(n.id); if (n.href) navigate(n.href); }}
                  className={`block w-full border-b border-white/[0.05] px-4 py-3 text-left transition hover:bg-white/[0.04] ${!n.read ? 'bg-[#8b5cf6]/[0.06]' : ''}`}
                >
                  <p className="text-sm font-medium text-white">{n.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{n.body}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-600">{relativeTime(n.createdAt)}</p>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#1a2030] to-[#131725] text-sm font-bold text-white ring-1 ring-white/10" aria-label="Account menu">
              {prefs.alias.slice(0, 1).toUpperCase()}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60 border-white/10 bg-[#0d1018] text-white">
            <DropdownMenuLabel>
              <p className="text-sm font-semibold">{prefs.alias}</p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <Pill tone="violet">{tier.name} tier</Pill>
                <Pill tone={signedIn ? 'green' : 'slate'}>
                  {signedIn ? <><Cloud className="h-3 w-3" /> Synced</> : <><CloudOff className="h-3 w-3" /> Guest</>}
                </Pill>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem onClick={() => navigate('/profile')}><User className="mr-2 h-4 w-4" /> Profile</DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/wallet')}><Wallet className="mr-2 h-4 w-4" /> Wallet</DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/profile/preferences')}><Settings className="mr-2 h-4 w-4" /> Preferences</DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/responsible-play')}><HeartHandshake className="mr-2 h-4 w-4" /> Responsible play</DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/admin')}><LayoutDashboard className="mr-2 h-4 w-4" /> Admin simulator</DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/10" />
            {signedIn ? (
              <DropdownMenuItem onClick={() => void signOut()}><LogOut className="mr-2 h-4 w-4" /> Sign out</DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => navigate('/login')}><LogOut className="mr-2 h-4 w-4" /> Sign in / register</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;
