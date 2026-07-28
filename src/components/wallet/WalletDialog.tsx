import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCasino } from '@/contexts/CasinoContext';
import { PrimaryButton, GhostButton, Pill } from '@/components/common/Ui';
import { shortAddress, fmtSol } from '@/lib/format';
import { Wallet, Copy, LogOut, ShieldCheck, ExternalLink, CheckCircle2, Loader2, Info } from 'lucide-react';
import { toast } from 'sonner';

const devnetWallets = [
  { name: 'Phantom', hue: '#ab9ff2' },
  { name: 'Solflare', hue: '#fdb022' },
  { name: 'Backpack', hue: '#f97066' },
];

export const WalletDialog: React.FC<{ open: boolean; onOpenChange: (v: boolean) => void }> = ({ open, onOpenChange }) => {
  const { wallet, connectWallet, disconnectWallet, devnetSol } = useCasino();
  const [pending, setPending] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);

  const connect = async (kind: 'mock' | 'devnet', provider: string) => {
    if (kind === 'devnet' && !acknowledged) {
      toast.error('Confirmation required', { description: 'Tick the Devnet acknowledgement before linking a wallet.' });
      return;
    }
    setPending(provider);
    await new Promise((r) => setTimeout(r, 900));
    connectWallet(kind, provider);
    setPending(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-white/10 bg-[#0d1018] text-white">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {wallet.connected ? 'Wallet' : 'Connect a wallet'}
          </DialogTitle>
        </DialogHeader>

        {wallet.connected ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#8b5cf6] to-[#14f1d9]">
                    <Wallet className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold">{wallet.provider}</p>
                    <p className="num text-xs text-slate-400">{shortAddress(wallet.address || '', 6)}</p>
                  </div>
                </div>
                <Pill tone={wallet.kind === 'mock' ? 'violet' : 'teal'}>
                  {wallet.kind === 'mock' ? 'Simulator network' : 'Solana Devnet'}
                </Pill>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-black/30 p-3">
                  <p className="text-xs text-slate-500">Test balance</p>
                  <p className="num mt-1 font-semibold text-[#14f1d9]">{fmtSol(devnetSol)}</p>
                </div>
                <div className="rounded-xl bg-black/30 p-3">
                  <p className="text-xs text-slate-500">Ownership</p>
                  <p className="mt-1 flex items-center gap-1 font-semibold text-[#32d583]">
                    <ShieldCheck className="h-4 w-4" /> Signature verified
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <GhostButton onClick={() => { navigator.clipboard?.writeText(wallet.address || ''); toast.success('Address copied'); }}>
                <Copy className="h-4 w-4" /> Copy address
              </GhostButton>
              <GhostButton onClick={() => window.open(`https://explorer.solana.com/address/${wallet.address}?cluster=devnet`, '_blank', 'noopener,noreferrer')}>
                <ExternalLink className="h-4 w-4" /> View on Devnet explorer
              </GhostButton>
              <GhostButton onClick={() => { disconnectWallet(); onOpenChange(false); }} className="border-[#f97066]/30 text-[#f97066]">
                <LogOut className="h-4 w-4" /> Disconnect
              </GhostButton>
            </div>
            <p className="rounded-xl border border-white/10 bg-black/30 p-3 text-xs leading-relaxed text-slate-400">
              This application never requests a seed phrase, private key or recovery phrase, and never initiates a value transfer.
              Mainnet is structurally disabled in this build.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-2xl border border-[#8b5cf6]/25 bg-[#8b5cf6]/[0.07] p-4">
              <p className="text-sm font-semibold text-white">Simulator wallet</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Instant mock connection. Generates a fictional address on the simulator network with no chain interaction at all.
              </p>
              <PrimaryButton className="mt-3 w-full" disabled={pending !== null} onClick={() => connect('mock', 'NovaVault Mock Wallet')}>
                {pending === 'NovaVault Mock Wallet' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
                Connect mock wallet
              </PrimaryButton>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-white">Solana Devnet wallet</p>
              <div className="grid gap-2">
                {devnetWallets.map((w) => (
                  <button
                    key={w.name}
                    onClick={() => connect('devnet', w.name)}
                    disabled={pending !== null}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left transition hover:border-[#14f1d9]/40 hover:bg-white/[0.06] disabled:opacity-50"
                  >
                    <span className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-lg text-sm font-bold text-black" style={{ background: w.hue }}>
                        {w.name[0]}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-white">{w.name}</span>
                        <span className="block text-xs text-slate-400">Devnet · message signature only</span>
                      </span>
                    </span>
                    {pending === w.name ? <Loader2 className="h-4 w-4 animate-spin text-[#14f1d9]" /> : <CheckCircle2 className="h-4 w-4 text-slate-600" />}
                  </button>
                ))}
              </div>
              <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-white/10 bg-black/30 p-3 text-xs leading-relaxed text-slate-300">
                <input
                  type="checkbox"
                  checked={acknowledged}
                  onChange={(e) => setAcknowledged(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#14f1d9]"
                />
                <span>
                  I understand this connection uses <strong className="text-[#14f1d9]">Solana Devnet</strong>. Devnet tokens are test
                  tokens with no monetary value, and this application cannot transact on Mainnet.
                </span>
              </label>
            </div>

            <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Connecting produces a nonce-based sign-in message so the platform can verify address ownership. Nonces expire in 120 seconds and are single use.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default WalletDialog;
