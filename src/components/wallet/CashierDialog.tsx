import React, { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCasino } from '@/contexts/CasinoContext';
import { PrimaryButton, GhostButton, Pill, Confetti } from '@/components/common/Ui';
import { fmtCredits, fmtSol, fmtDateTime, shortAddress } from '@/lib/format';
import { Coins, Gift, Landmark, Loader2, ArrowUpRight, ArrowDownLeft, Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

const packages = [1000, 5000, 10000];

export const CashierDialog: React.FC<{ open: boolean; onOpenChange: (v: boolean) => void; initialTab?: string }> = ({ open, onOpenChange, initialTab = 'demo' }) => {
  const { credits, bonus, devnetSol, lastDailyClaim, claimDaily, simulateDeposit, simulateWithdrawal, ledger, wallet } = useCasino();
  const [pkg, setPkg] = useState(5000);
  const [depositSol, setDepositSol] = useState('0.05');
  const [wdAmount, setWdAmount] = useState('2500');
  const [wdAddress, setWdAddress] = useState('');
  const [wdState, setWdState] = useState<'idle' | 'validating' | 'processing' | 'approved' | 'complete' | 'failed'>('idle');
  const [confetti, setConfetti] = useState(false);

  const nextClaimMs = useMemo(() => {
    if (!lastDailyClaim) return 0;
    return Math.max(0, new Date(lastDailyClaim).getTime() + 86400000 - Date.now());
  }, [lastDailyClaim]);

  const claim = () => {
    if (nextClaimMs > 0) {
      toast.error('Daily package already claimed', { description: 'Come back when the timer resets.' });
      return;
    }
    claimDaily(pkg);
    setConfetti(true);
    setTimeout(() => setConfetti(false), 2200);
  };

  const runWithdrawal = async () => {
    setWdState('validating');
    await new Promise((r) => setTimeout(r, 500));
    const amount = Number(wdAmount);
    if (!wdAddress || wdAddress.trim().length < 32) {
      setWdState('failed');
      toast.error('Address validation failed', { description: 'Enter a base58 address of at least 32 characters.' });
      return;
    }
    setWdState('processing');
    const ok = await simulateWithdrawal(amount, wdAddress);
    if (!ok) { setWdState('failed'); return; }
    setWdState('approved');
    await new Promise((r) => setTimeout(r, 700));
    setWdState('complete');
  };

  const recent = ledger.slice(0, 8);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-white/10 bg-[#0d1018] text-white">
        <Confetti show={confetti} />
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display text-xl">
            Cashier
            <Pill tone="teal">Simulation only</Pill>
          </DialogTitle>
        </DialogHeader>

        <div className="mb-2 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <p className="text-[11px] uppercase tracking-wider text-slate-500">Play credits</p>
            <p className="num mt-1 text-sm font-bold text-white">{fmtCredits(credits)}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <p className="text-[11px] uppercase tracking-wider text-slate-500">Bonus</p>
            <p className="num mt-1 text-sm font-bold text-[#c4b5fd]">{fmtCredits(bonus)}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <p className="text-[11px] uppercase tracking-wider text-slate-500">Devnet SOL</p>
            <p className="num mt-1 text-sm font-bold text-[#14f1d9]">{devnetSol.toFixed(4)}</p>
          </div>
        </div>

        <Tabs defaultValue={initialTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-white/[0.04]">
            <TabsTrigger value="demo" className="text-xs data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Demo credits</TabsTrigger>
            <TabsTrigger value="devnet" className="text-xs data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Solana Devnet</TabsTrigger>
            <TabsTrigger value="withdraw" className="text-xs data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Withdraw</TabsTrigger>
            <TabsTrigger value="tx" className="text-xs data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Transactions</TabsTrigger>
          </TabsList>

          <TabsContent value="demo" className="mt-4 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {packages.map((p) => (
                <button
                  key={p}
                  onClick={() => setPkg(p)}
                  className={`rounded-xl border p-4 text-center transition ${pkg === p ? 'border-[#8b5cf6] bg-[#8b5cf6]/15 glow-violet' : 'border-white/10 bg-white/[0.03] hover:border-white/25'}`}
                >
                  <Coins className={`mx-auto h-5 w-5 ${pkg === p ? 'text-[#c4b5fd]' : 'text-slate-400'}`} />
                  <p className="num mt-2 text-sm font-bold text-white">{p.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-500">credits</p>
                </button>
              ))}
            </div>
            <PrimaryButton className="w-full" onClick={claim} disabled={nextClaimMs > 0}>
              <Gift className="h-4 w-4" />
              {nextClaimMs > 0
                ? `Next claim in ${Math.ceil(nextClaimMs / 3600000)}h`
                : `Claim ${pkg.toLocaleString()} play credits`}
            </PrimaryButton>
            <p className="text-xs leading-relaxed text-slate-500">
              The daily package refreshes every 24 hours. Play credits are a simulation currency: they cannot be purchased, sold, transferred off-platform or redeemed for anything of value.
            </p>
          </TabsContent>

          <TabsContent value="devnet" className="mt-4 space-y-4">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Wallet status</span>
                <span className={wallet.connected ? 'text-[#32d583]' : 'text-[#fdb022]'}>
                  {wallet.connected ? `${wallet.provider} · ${shortAddress(wallet.address || '', 4)}` : 'Not connected'}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-slate-400">Network</span>
                <Pill tone="teal">Devnet</Pill>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-slate-400">Simulated rate</span>
                <span className="num text-white">1 SOL = 20,000 credits</span>
              </div>
            </div>
            <div>
              <label htmlFor="dep" className="mb-1.5 block text-xs font-medium text-slate-400">Devnet SOL to convert</label>
              <input
                id="dep" type="number" min="0.001" step="0.001" value={depositSol}
                onChange={(e) => setDepositSol(e.target.value)}
                className="num w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#14f1d9]"
              />
            </div>
            <PrimaryButton
              className="w-full"
              disabled={!wallet.connected || Number(depositSol) <= 0 || Number(depositSol) > devnetSol}
              onClick={() => {
                simulateDeposit(Number(depositSol));
                toast.success('Simulated deposit complete', { description: `${(Number(depositSol) * 20000).toLocaleString()} credits added. No transaction was broadcast.` });
              }}
            >
              <ArrowDownLeft className="h-4 w-4" /> Simulate deposit
            </PrimaryButton>
            {!wallet.connected && <p className="text-xs text-[#fdb022]">Connect a wallet first to run the deposit simulator.</p>}
            <div className="rounded-xl border border-[#14f1d9]/25 bg-[#14f1d9]/[0.06] p-3 text-xs leading-relaxed text-slate-300">
              Need Devnet SOL? Public faucets such as <span className="text-[#14f1d9]">faucet.solana.com</span> distribute free test tokens.
              These tokens exist only on Devnet and have <strong>no monetary value</strong>. This transaction uses Solana Devnet and has no real monetary value.
            </div>
          </TabsContent>

          <TabsContent value="withdraw" className="mt-4 space-y-4">
            <div>
              <label htmlFor="wda" className="mb-1.5 block text-xs font-medium text-slate-400">Amount (play credits)</label>
              <input id="wda" type="number" value={wdAmount} onChange={(e) => setWdAmount(e.target.value)}
                className="num w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#8b5cf6]" />
            </div>
            <div>
              <label htmlFor="wdd" className="mb-1.5 block text-xs font-medium text-slate-400">Destination Devnet address</label>
              <input id="wdd" value={wdAddress} onChange={(e) => setWdAddress(e.target.value)} placeholder="Base58 address (min 32 characters)"
                className="num w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm">
              <span className="text-slate-400">Estimated network fee</span>
              <span className="num text-white">0.000005 SOL</span>
            </div>
            <PrimaryButton className="w-full" onClick={runWithdrawal} disabled={wdState === 'processing' || wdState === 'validating'}>
              {(wdState === 'processing' || wdState === 'validating') ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" />}
              Run withdrawal simulation
            </PrimaryButton>
            <div className="space-y-1.5 text-xs">
              {[
                ['validating', 'Validating destination address'],
                ['processing', 'Processing withdrawal request'],
                ['approved', 'Risk review approved'],
                ['complete', 'Simulation settled — nothing was broadcast'],
              ].map(([key, label]) => {
                const order = ['idle', 'validating', 'processing', 'approved', 'complete'];
                const active = order.indexOf(wdState) >= order.indexOf(key as string) && wdState !== 'idle';
                return (
                  <p key={key} className={active ? 'text-[#32d583]' : 'text-slate-600'}>
                    {active ? '●' : '○'} {label}
                  </p>
                );
              })}
              {wdState === 'failed' && <p className="text-[#f97066]">● Simulation failed — check the amount and address then retry.</p>}
            </div>
            <p className="rounded-xl border border-white/10 bg-black/30 p-3 text-xs leading-relaxed text-slate-500">
              Withdrawals are disabled at the configuration level (<span className="num">WITHDRAWALS_ENABLED=false</span>). This flow demonstrates the state machine a licensed operator would implement; no value transfer occurs.
            </p>
          </TabsContent>

          <TabsContent value="tx" className="mt-4">
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {recent.map((e) => (
                <div key={e.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{e.note || e.type}</p>
                    <p className="num text-[11px] text-slate-500">{fmtDateTime(e.createdAt)} · {e.reference}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`num text-sm font-semibold ${e.amount >= 0 ? 'text-[#32d583]' : 'text-[#f97066]'}`}>
                      {e.amount >= 0 ? '+' : ''}{fmtCredits(e.amount)}
                    </span>
                    <button onClick={() => { navigator.clipboard?.writeText(e.reference); toast.success('Reference copied'); }} aria-label="Copy reference" className="text-slate-500 transition hover:text-white">
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <a href="/transactions" className="mt-3 inline-flex items-center gap-1 text-sm text-[#14f1d9] hover:underline">
              Open full transaction history <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default CashierDialog;
