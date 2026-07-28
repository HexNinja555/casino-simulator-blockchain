import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PrimaryButton, DemoBadge } from '@/components/common/Ui';
import { toast } from 'sonner';
import { Mail, ShieldAlert } from 'lucide-react';

const columns = [
  { title: 'Casino', links: [['/casino', 'All games'], ['/casino/originals', 'Originals'], ['/casino/slots', 'Slots'], ['/casino/table-games', 'Table games'], ['/casino/new', 'New releases'], ['/casino/favorites', 'Favorites']] },
  { title: 'Rewards', links: [['/promotions', 'Promotions'], ['/rewards', 'Rewards hub'], ['/missions', 'Missions'], ['/achievements', 'Achievements'], ['/vip', 'VIP club'], ['/tournaments', 'Tournaments']] },
  { title: 'Account', links: [['/wallet', 'Wallet'], ['/transactions', 'Transactions'], ['/profile', 'Profile'], ['/profile/security', 'Security'], ['/profile/preferences', 'Preferences'], ['/login', 'Sign in']] },
  { title: 'Platform', links: [['/fairness', 'Provably fair'], ['/fairness/verify', 'Verify a result'], ['/support', 'Support centre'], ['/responsible-play', 'Responsible play'], ['/demo-disclosure', 'Demo disclosure'], ['/admin', 'Admin simulator']] },
];

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [smsOptIn, setSmsOptIn] = useState(true);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error('Enter a valid email address');
      return;
    }
    setBusy(true);
    try {
      await fetch('https://famous.ai/api/crm/6a684ec61ff0ca42636b6e06/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          phone: phone.trim() ? phone.trim() : undefined,
          sms_opt_in: smsOptIn === true,
          source: 'footer-signup',
          tags: ['newsletter', 'casino-simulator'],
        }),
      });
      toast.success('You are on the list', { description: 'Simulator release notes will arrive in your inbox.' });
      setEmail(''); setPhone('');
    } catch {
      toast.error('Signup failed', { description: 'Please try again in a moment.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="mt-16 border-t border-white/[0.06] bg-[#080a10]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#8b5cf6] to-[#14f1d9]">
                <span className="absolute inset-[2px] rounded-[10px] bg-[#080a10]" />
                <span className="relative font-display text-sm font-bold text-white">N</span>
              </span>
              <span className="font-display text-lg font-bold text-white">Nova<span className="text-[#14f1d9]">Vault</span></span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              A premium casino simulation platform built on play credits and Solana Devnet. Nothing on this site can be
              purchased, wagered for money, or redeemed for anything of value.
            </p>
            <DemoBadge className="mt-4" />

            <form onSubmit={submit} className="mt-6 space-y-2.5">
              <label htmlFor="footer-email" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Simulator release notes</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="footer-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com" required
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]"
                />
              </div>
              <input
                id="footer-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number (optional)"
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]"
              />
              <label className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                <input type="checkbox" checked={smsOptIn} onChange={(e) => setSmsOptIn(e.target.checked)} className="mt-0.5 h-3.5 w-3.5 accent-[#8b5cf6]" />
                <span>Text me updates. Msg &amp; data rates may apply. Reply STOP to unsubscribe.</span>
              </label>
              <PrimaryButton type="submit" disabled={busy} className="w-full">
                {busy ? 'Subscribing…' : 'Subscribe'}
              </PrimaryButton>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{col.title}</p>
                <ul className="space-y-2">
                  {col.links.map(([to, label]) => (
                    <li key={to}>
                      <Link to={to} className="text-sm text-slate-400 transition hover:text-white">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-[#fdb022]/25 bg-[#fdb022]/[0.06] p-4">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-[#fdd08a]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>No real-money gambling.</strong> NovaVault runs in simulation mode with play credits only.
              Solana access is limited to Devnet test tokens. Real-money features remain disabled behind a server-side
              compliance gate that requires licensing, KYC/AML, geolocation, certification and a security audit before it can open.
              If gambling is affecting you or someone you know, contact a local support service such as BeGambleAware or the National Council on Problem Gambling.
            </span>
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} NovaVault Simulator. A fictional demonstration platform.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <Link to="/responsible-play" className="hover:text-white">Responsible play</Link>
            <Link to="/demo-disclosure" className="hover:text-white">Demo disclosure</Link>
            <span className="num rounded-full border border-white/10 px-2 py-0.5">SOLANA_NETWORK=devnet</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
