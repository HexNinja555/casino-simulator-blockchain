import React, { useMemo, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useCasino, LedgerEntryType } from '@/contexts/CasinoContext';
import { useUi } from '@/contexts/UiContext';
import { Panel, Pill, PrimaryButton, GhostButton, SectionHeading, EmptyState, CountUp } from '@/components/common/Ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fmtCredits, fmtDateTime, shortAddress, downloadCsv } from '@/lib/format';
import { Wallet, Download, Copy, RefreshCcw, ExternalLink, Coins, Cloud, CloudOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const types: (LedgerEntryType | 'ALL')[] = ['ALL', 'DEMO_CREDIT_CLAIM', 'SIMULATED_DEPOSIT', 'SIMULATED_WITHDRAWAL', 'BET_PLACED', 'GAME_WIN', 'BONUS_GRANTED', 'MISSION_REWARD', 'VIP_REWARD', 'TOURNAMENT_REWARD', 'ADMIN_ADJUSTMENT'];

export const WalletPage: React.FC = () => {
  const { pathname } = useLocation();
  const {
    credits, bonus, devnetSol, rewardPoints, ledger, wallet, disconnectWallet, resetAccount, rounds,
    signedIn, hydrating, refresh, accountId,
  } = useCasino();
  const { openCashier, openWallet } = useUi();
  const [filter, setFilter] = useState<LedgerEntryType | 'ALL'>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => ledger.filter((l) =>
    (filter === 'ALL' || l.type === filter) &&
    (!query || (l.note || '').toLowerCase().includes(query.toLowerCase()) || l.reference.toLowerCase().includes(query.toLowerCase()))
  ), [ledger, filter, query]);

  const reconciliation = useMemo(() => {
    const calculated = ledger.reduce((a, l) => a + l.amount, 0);
    return { calculated, displayed: credits + bonus, ok: Math.abs(calculated - (credits + bonus)) < 0.01 };
  }, [ledger, credits, bonus]);

  const defaultTab = pathname.includes('transactions') ? 'history' : 'overview';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Account" title="Wallet & ledger"
        subtitle="Play credits, bonus credits and Devnet display balance. Every movement writes an append-only ledger entry." />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Pill tone={signedIn ? 'green' : 'amber'}>
          {signedIn ? <><Cloud className="h-3 w-3" /> Synced to database</> : <><CloudOff className="h-3 w-3" /> Guest — this device only</>}
        </Pill>
        {accountId && <Pill tone="slate">Account {accountId.slice(0, 8)}</Pill>}
        {signedIn ? (
          <GhostButton className="px-3 py-1.5 text-xs" onClick={() => void refresh()} disabled={hydrating}>
            {hydrating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCcw className="h-3.5 w-3.5" />} Sync now
          </GhostButton>
        ) : (
          <Link to="/register"><GhostButton className="px-3 py-1.5 text-xs">Create an account to sync</GhostButton></Link>
        )}
      </div>

      <Tabs defaultValue={defaultTab}>
        <TabsList className="mb-6 grid w-full max-w-md grid-cols-2 bg-white/[0.04]">
          <TabsTrigger value="overview" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Overview</TabsTrigger>
          <TabsTrigger value="history" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Play credits', value: credits, tone: 'text-white' },
              { label: 'Bonus credits', value: bonus, tone: 'text-[#c4b5fd]' },
              { label: 'Reward points', value: rewardPoints, tone: 'text-[#14f1d9]' },
              { label: 'Rounds settled', value: rounds.length, tone: 'text-[#fdb022]' },
            ].map((s) => (
              <Panel key={s.label} className="p-5">
                <p className="text-xs uppercase tracking-wider text-slate-500">{s.label}</p>
                <p className={cn('num mt-2 text-2xl font-bold', s.tone)}><CountUp value={s.value} /></p>
              </Panel>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Panel className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">Connected wallet</h3>
                <Pill tone={wallet.connected ? 'green' : 'slate'}>{wallet.connected ? wallet.network : 'Not connected'}</Pill>
              </div>
              {wallet.connected ? (
                <>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#8b5cf6] to-[#14f1d9]"><Wallet className="h-5 w-5 text-white" /></div>
                    <div><p className="font-semibold text-white">{wallet.provider}</p><p className="num text-xs text-slate-400">{shortAddress(wallet.address || '', 8)}</p></div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-black/30 p-3"><p className="text-xs text-slate-500">Devnet SOL</p><p className="num font-bold text-[#14f1d9]">{devnetSol.toFixed(4)}</p></div>
                    <div className="rounded-xl bg-black/30 p-3"><p className="text-xs text-slate-500">Signature</p><p className="text-sm font-semibold text-[#32d583]">Verified</p></div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <GhostButton className="py-2 text-xs" onClick={() => { navigator.clipboard?.writeText(wallet.address || ''); toast.success('Address copied'); }}><Copy className="h-3.5 w-3.5" /> Copy</GhostButton>
                    <GhostButton className="py-2 text-xs" onClick={() => window.open(`https://explorer.solana.com/address/${wallet.address}?cluster=devnet`, '_blank', 'noopener,noreferrer')}><ExternalLink className="h-3.5 w-3.5" /> Explorer</GhostButton>
                    <GhostButton className="py-2 text-xs" onClick={disconnectWallet}>Disconnect</GhostButton>
                  </div>
                </>
              ) : (
                <div className="mt-4">
                  <p className="text-sm text-slate-400">No wallet linked. Connect the mock simulator wallet or a Devnet browser wallet to unlock the Devnet explorer bonus.</p>
                  <PrimaryButton className="mt-4" onClick={openWallet}><Wallet className="h-4 w-4" /> Connect wallet</PrimaryButton>
                </div>
              )}
            </Panel>

            <Panel className="p-5">
              <h3 className="font-display text-lg font-bold text-white">Cashier actions</h3>
              <div className="mt-4 grid gap-2">
                <PrimaryButton onClick={() => openCashier('demo')}><Coins className="h-4 w-4" /> Claim demo credits</PrimaryButton>
                <GhostButton onClick={() => openCashier('devnet')}>Simulate a Devnet deposit</GhostButton>
                <GhostButton onClick={() => openCashier('withdraw')}>Run the withdrawal simulator</GhostButton>
                <GhostButton className="border-[#f97066]/30 text-[#f97066]" onClick={() => { if (confirm('Reset the demo account? Balances, ledger and progress will be cleared.')) resetAccount(); }}>
                  <RefreshCcw className="h-4 w-4" /> Reset demo account
                </GhostButton>
              </div>
              <div className={cn('mt-4 rounded-xl border p-3 text-xs', reconciliation.ok ? 'border-[#32d583]/25 bg-[#32d583]/[0.06] text-[#8ee9bb]' : 'border-[#fdb022]/30 bg-[#fdb022]/[0.08] text-[#fdd08a]')}>
                <p className="font-semibold">Ledger reconciliation</p>
                <p className="num mt-1">Ledger sum {fmtCredits(reconciliation.calculated)} · displayed {fmtCredits(reconciliation.displayed)}</p>
                <p className="mt-1">{reconciliation.ok ? 'Balances reconcile with the append-only ledger.' : 'Mismatch detected — simulator wallet actions would be frozen pending review in production.'}</p>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                When signed in, wagers, payouts, mission claims and promotion claims are re-validated by the
                <span className="num"> casino-wallet </span> edge function and written with an idempotency key, so a repeated
                request can never double-spend or double-credit.
              </p>
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Panel className="p-4">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes and references…"
                aria-label="Search transactions"
                className="flex-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
              <select value={filter} onChange={(e) => setFilter(e.target.value as LedgerEntryType | 'ALL')} aria-label="Filter by entry type"
                className="rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-[#8b5cf6]">
                {types.map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
              </select>
              <GhostButton className="py-2.5 text-xs" onClick={() => downloadCsv('novavault-ledger.csv', filtered as unknown as Record<string, unknown>[])}>
                <Download className="h-3.5 w-3.5" /> CSV
              </GhostButton>
            </div>

            {filtered.length === 0 ? (
              <EmptyState title="No matching entries" body="Adjust the filter or clear the search to see your full ledger." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/[0.06] text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Type</th><th className="px-3 py-2">Note</th>
                      <th className="hidden px-3 py-2 md:table-cell">Reference</th>
                      <th className="px-3 py-2 text-right">Amount</th>
                      <th className="hidden px-3 py-2 text-right sm:table-cell">Balance after</th>
                      <th className="hidden px-3 py-2 lg:table-cell">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {filtered.slice(0, 100).map((l) => (
                      <tr key={l.id} className="transition hover:bg-white/[0.03]">
                        <td className="px-3 py-2.5"><Pill tone={l.amount >= 0 ? 'green' : 'slate'}>{l.type.replace(/_/g, ' ').toLowerCase()}</Pill></td>
                        <td className="px-3 py-2.5 text-slate-300">{l.note || l.game || '—'}</td>
                        <td className="num hidden px-3 py-2.5 text-slate-500 md:table-cell">
                          <button onClick={() => { navigator.clipboard?.writeText(l.reference); toast.success('Reference copied'); }} className="hover:text-white">{l.reference}</button>
                        </td>
                        <td className={cn('num px-3 py-2.5 text-right font-semibold', l.amount >= 0 ? 'text-[#32d583]' : 'text-[#f97066]')}>
                          {l.amount >= 0 ? '+' : ''}{fmtCredits(l.amount)}
                        </td>
                        <td className="num hidden px-3 py-2.5 text-right text-slate-400 sm:table-cell">{fmtCredits(l.balanceAfter)}</td>
                        <td className="num hidden px-3 py-2.5 text-slate-500 lg:table-cell">{fmtDateTime(l.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WalletPage;
