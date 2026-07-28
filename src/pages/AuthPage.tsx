import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useCasino } from '@/contexts/CasinoContext';
import { useUi } from '@/contexts/UiContext';
import { Panel, PrimaryButton, GhostButton, DemoBadge, Pill } from '@/components/common/Ui';
import { mediaAssets } from '@/data/media';
import { Mail, Wallet, KeyRound, Sparkles, Loader2, ShieldCheck, LogOut } from 'lucide-react';
import { toast } from 'sonner';

export const AuthPage: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { signIn, signUp, sendMagicLink, signOut, signedIn, hydrating, prefs, credits, bonus } = useCasino();
  const { openWallet } = useUi();
  const isRegister = pathname.includes('register');

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [alias, setAlias] = useState('');
  const [password, setPassword] = useState('');
  const [smsOptIn, setSmsOptIn] = useState(true);
  const [busy, setBusy] = useState<'form' | 'magic' | null>(null);

  const subscribeToCrm = async (source: string) => {
    try {
      await fetch('https://famous.ai/api/crm/6a684ec61ff0ca42636b6e06/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email, name: alias || undefined,
          phone: phone.trim() ? phone.trim() : undefined,
          sms_opt_in: smsOptIn === true,
          source,
          tags: ['casino-simulator', isRegister ? 'signup' : 'signin'],
        }),
      });
    } catch { /* non-blocking */ }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error('Enter a valid email address'); return; }
    if (password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setBusy('form');
    const result = isRegister ? await signUp(email, password, alias || undefined) : await signIn(email, password);
    if (!result.ok) {
      setBusy(null);
      toast.error(isRegister ? 'Could not create the account' : 'Sign in failed', { description: result.error });
      return;
    }
    await subscribeToCrm(isRegister ? 'register' : 'login');
    setBusy(null);
    if (result.confirmEmail) {
      toast.success('Check your inbox', { description: 'Confirm your email address to finish creating the account.' });
      return;
    }
    toast.success(isRegister ? 'Account created' : 'Signed in', { description: 'Your simulator progress now syncs across devices.' });
    navigate('/');
  };

  const magicLink = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error('Enter your email first'); return; }
    setBusy('magic');
    const result = await sendMagicLink(email);
    await subscribeToCrm('magic-link');
    setBusy(null);
    if (!result.ok) { toast.error('Could not send the link', { description: result.error }); return; }
    toast.success('Magic link sent', { description: 'Open the link in your inbox to sign in on this device.' });
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-center">
      <div className="relative hidden overflow-hidden rounded-3xl lg:block">
        <img src={mediaAssets.heroes[1]} alt="" className="h-[520px] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-[#07080d]/60 to-transparent" />
        <div className="absolute bottom-0 p-8">
          <DemoBadge />
          <h2 className="mt-3 font-display text-3xl font-bold text-white">Progress that follows you</h2>
          <p className="mt-2 max-w-sm text-sm text-slate-300">
            An account stores your credit ledger, mission progress and VIP XP in the database, so the same balance appears on
            every device. Every wager and payout is validated server-side with an idempotency key.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Pill tone="teal">No real-money wagering</Pill>
            <Pill tone="violet">Devnet only</Pill>
            <Pill tone="green"><ShieldCheck className="h-3 w-3" /> Row level security</Pill>
          </div>
        </div>
      </div>

      <Panel className="p-7">
        {signedIn ? (
          <div>
            <h1 className="font-display text-2xl font-bold text-white">You are signed in</h1>
            <p className="mt-1 text-sm text-slate-400">
              Playing as <span className="font-semibold text-white">{prefs.alias}</span> with a synced balance of{' '}
              <span className="num text-[#14f1d9]">{(credits + bonus).toLocaleString()}</span> credits.
            </p>
            {hydrating && <p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-3 w-3 animate-spin" /> Syncing account…</p>}
            <div className="mt-6 grid gap-2">
              <PrimaryButton onClick={() => navigate('/casino')}>Enter the lobby</PrimaryButton>
              <GhostButton onClick={() => navigate('/wallet')}>Open wallet & ledger</GhostButton>
              <GhostButton className="border-[#f97066]/30 text-[#f97066]" onClick={() => signOut()}>
                <LogOut className="h-4 w-4" /> Sign out
              </GhostButton>
            </div>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl font-bold text-white">{isRegister ? 'Create an account' : 'Sign in'}</h1>
            <p className="mt-1 text-sm text-slate-400">
              {isRegister
                ? 'Email and password accounts store your simulator state in the database. No payment details are ever requested.'
                : 'Use email and password, a magic link, or keep playing as a guest.'}
            </p>

            <form onSubmit={submit} className="mt-6 space-y-3">
              {isRegister && (
                <input value={alias} onChange={(e) => setAlias(e.target.value)} placeholder="Display alias" aria-label="Display alias"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
              )}
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email" required
                  className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
              </div>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number (optional)" aria-label="Phone number"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 8 characters)" aria-label="Password"
                  className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
              </div>
              <label className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                <input type="checkbox" checked={smsOptIn} onChange={(e) => setSmsOptIn(e.target.checked)} className="mt-0.5 h-3.5 w-3.5 accent-[#8b5cf6]" />
                <span>Text me updates. Msg &amp; data rates may apply. Reply STOP to unsubscribe.</span>
              </label>
              <PrimaryButton type="submit" className="w-full" disabled={busy !== null}>
                {busy === 'form' ? <><Loader2 className="h-4 w-4 animate-spin" /> Working…</> : isRegister ? 'Create account' : 'Sign in'}
              </PrimaryButton>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-slate-600">
              <span className="h-px flex-1 bg-white/10" /> or continue with <span className="h-px flex-1 bg-white/10" />
            </div>

            <div className="grid gap-2">
              <GhostButton onClick={magicLink} disabled={busy !== null}>
                {busy === 'magic' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Email me a magic link
              </GhostButton>
              <GhostButton onClick={openWallet}><Wallet className="h-4 w-4" /> Solana wallet sign-in</GhostButton>
              <div className="grid grid-cols-2 gap-2">
                <GhostButton onClick={() => toast('Google sign-in is a placeholder in this build.')}>Google</GhostButton>
                <GhostButton onClick={() => toast('Discord sign-in is a placeholder in this build.')}>Discord</GhostButton>
              </div>
              <GhostButton onClick={() => navigate('/')}>Continue as guest</GhostButton>
            </div>

            <p className="mt-5 text-center text-xs text-slate-500">
              {isRegister ? 'Already have an account? ' : 'New here? '}
              <Link to={isRegister ? '/login' : '/register'} className="text-[#14f1d9] hover:underline">{isRegister ? 'Sign in' : 'Create one'}</Link>
            </p>
            <p className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3 text-[11px] leading-relaxed text-slate-500">
              Guest play works without an account but stays on this device only. Registering moves your balances, ledger,
              rounds, missions and VIP XP into the database behind row-level security tied to your user id.
            </p>
          </>
        )}
      </Panel>
    </div>
  );
};

export default AuthPage;
