import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import Footer from './Footer';
import ActivityPanel from './ActivityPanel';
import SearchDialog from './SearchDialog';
import WalletDialog from '@/components/wallet/WalletDialog';
import CashierDialog from '@/components/wallet/CashierDialog';
import { useUi } from '@/contexts/UiContext';
import { useCasino } from '@/contexts/CasinoContext';
import { fmtDuration } from '@/lib/format';
import { Link } from 'react-router-dom';
import { ShieldAlert, Clock } from 'lucide-react';

const StatusRibbon: React.FC = () => {
  const { canPlay, sessionStart, responsible } = useCasino();
  const [elapsed, setElapsed] = React.useState(0);
  useEffect(() => {
    const t = setInterval(() => setElapsed(Date.now() - sessionStart), 1000);
    return () => clearInterval(t);
  }, [sessionStart]);

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-white/[0.06] bg-gradient-to-r from-[#8b5cf6]/12 via-transparent to-[#14f1d9]/12 px-4 py-1.5 text-[11px] text-slate-300">
      <span className="flex items-center gap-1.5 font-semibold text-[#14f1d9]">
        <ShieldAlert className="h-3.5 w-3.5" /> Demo Mode · Play Credits Only · Solana Devnet
      </span>
      <span className="hidden items-center gap-1.5 sm:flex">
        <Clock className="h-3.5 w-3.5 text-slate-500" /> Session <span className="num">{fmtDuration(elapsed)}</span>
      </span>
      {responsible.sessionReminderMinutes > 0 && (
        <span className="hidden text-slate-500 md:inline">Reality check every {responsible.sessionReminderMinutes}m</span>
      )}
      {!canPlay.ok && <span className="text-[#fdb022]">{canPlay.reason}</span>}
      <Link to="/responsible-play" className="text-slate-400 underline-offset-2 hover:text-white hover:underline">Responsible play</Link>
    </div>
  );
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { walletOpen, setWalletOpen, cashierOpen, setCashierOpen, searchOpen, setSearchOpen, openSearch, cashierTab } = useUi();
  const { pathname } = useLocation();

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      if (e.key === '/') { e.preventDefault(); openSearch(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openSearch]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StatusRibbon />
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-24 lg:pb-0">
          {children}
          <Footer />
        </main>
        <ActivityPanel />
      </div>
      <MobileNav />
      <WalletDialog open={walletOpen} onOpenChange={setWalletOpen} />
      <CashierDialog open={cashierOpen} onOpenChange={setCashierOpen} initialTab={cashierTab} />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
};

export default AppShell;
