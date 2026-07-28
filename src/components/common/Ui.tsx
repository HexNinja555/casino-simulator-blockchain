import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { ShieldAlert, ArrowRight, Inbox, AlertTriangle } from 'lucide-react';

export const Panel: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...rest }) => (
  <div className={cn('rounded-2xl border border-white/[0.07] bg-[#0d1018]/85 backdrop-blur-sm shadow-[0_18px_50px_-25px_rgba(0,0,0,1)]', className)} {...rest}>
    {children}
  </div>
);

export const DemoBadge: React.FC<{ className?: string; compact?: boolean }> = ({ className, compact }) => (
  <span className={cn('inline-flex items-center gap-1.5 rounded-full border border-[#14f1d9]/30 bg-[#14f1d9]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#14f1d9]', className)}>
    <ShieldAlert className="h-3 w-3" />
    {compact ? 'Demo' : 'Demo Mode · Play Credits'}
  </span>
);

export const SectionHeading: React.FC<{
  eyebrow?: string; title: string; subtitle?: string; action?: { label: string; to: string };
  center?: boolean;
}> = ({ eyebrow, title, subtitle, action, center }) => (
  <div className={cn('mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between', center && 'sm:flex-col sm:items-center text-center')}>
    <div className={cn(center && 'mx-auto max-w-2xl')}>
      {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#14f1d9]">{eyebrow}</p>}
      <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">{title}</h2>
      {subtitle && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{subtitle}</p>}
    </div>
    {action && (
      <Link to={action.to} className="group inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-[#8b5cf6]/50 hover:text-white">
        {action.label}
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </Link>
    )}
  </div>
);

export const CountUp: React.FC<{ value: number; decimals?: number; className?: string; duration?: number }> = ({ value, decimals = 0, className, duration = 700 }) => {
  const [display, setDisplay] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const initial = from.current;
    const delta = value - initial;
    if (delta === 0) return;
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(initial + delta * eased);
      if (p < 1) frame = requestAnimationFrame(tick);
      else from.current = value;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);
  return (
    <span className={cn('num', className)}>
      {display.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  );
};

export const EmptyState: React.FC<{ title: string; body: string; action?: React.ReactNode; icon?: React.ReactNode }> = ({ title, body, action, icon }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
    <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-slate-400">{icon || <Inbox className="h-6 w-6" />}</div>
    <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
    <p className="mt-2 max-w-md text-sm text-slate-400">{body}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState: React.FC<{ title: string; body: string; requestId?: string; onRetry?: () => void }> = ({ title, body, requestId, onRetry }) => (
  <div className="rounded-2xl border border-[#f97066]/30 bg-[#f97066]/[0.07] p-6">
    <div className="flex items-start gap-3">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#f97066]" />
      <div className="flex-1">
        <h3 className="font-display font-semibold text-white">{title}</h3>
        <p className="mt-1 text-sm text-slate-300">{body}</p>
        {requestId && <p className="num mt-2 text-xs text-slate-500">Request ID: {requestId}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {onRetry && (
            <button onClick={onRetry} className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/20">Retry</button>
          )}
          <Link to="/support" className="rounded-lg border border-white/15 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-white/5">Contact support</Link>
        </div>
      </div>
    </div>
  </div>
);

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('skeleton rounded-xl', className)} />
);

export const Pill: React.FC<{ children: React.ReactNode; tone?: 'violet' | 'teal' | 'amber' | 'slate' | 'green' | 'red'; className?: string }> = ({ children, tone = 'slate', className }) => {
  const tones: Record<string, string> = {
    violet: 'border-[#8b5cf6]/35 bg-[#8b5cf6]/12 text-[#c4b5fd]',
    teal: 'border-[#14f1d9]/30 bg-[#14f1d9]/10 text-[#14f1d9]',
    amber: 'border-[#fdb022]/30 bg-[#fdb022]/10 text-[#fdb022]',
    green: 'border-[#32d583]/30 bg-[#32d583]/10 text-[#32d583]',
    red: 'border-[#f97066]/30 bg-[#f97066]/10 text-[#f97066]',
    slate: 'border-white/10 bg-white/[0.04] text-slate-300',
  };
  return <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', tones[tone], className)}>{children}</span>;
};

export const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className, children, ...rest }) => (
  <button
    className={cn(
      'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(139,92,246,0.9)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b5cf6] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none',
      className,
    )}
    {...rest}
  >
    {children}
  </button>
);

export const GhostButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className, children, ...rest }) => (
  <button
    className={cn(
      'inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-[#14f1d9]/50 hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14f1d9] disabled:cursor-not-allowed disabled:opacity-40',
      className,
    )}
    {...rest}
  >
    {children}
  </button>
);

export const ProgressBar: React.FC<{ value: number; max: number; tone?: string; className?: string }> = ({ value, max, tone = 'from-[#8b5cf6] to-[#14f1d9]', className }) => {
  const pct = Math.min(100, Math.max(0, (value / Math.max(1, max)) * 100));
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-white/[0.07]', className)} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-700', tone)} style={{ width: `${pct}%` }} />
    </div>
  );
};

export const Confetti: React.FC<{ show: boolean }> = ({ show }) => {
  if (!show) return null;
  const colors = ['#8b5cf6', '#14f1d9', '#fdb022', '#32d583', '#f8fafc'];
  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-hidden="true">
      {Array.from({ length: 42 }).map((_, i) => (
        <span
          key={i}
          className="absolute h-2 w-2 rounded-[2px]"
          style={{
            left: `${(i * 7.3) % 100}%`,
            background: colors[i % colors.length],
            animation: `confetti-fall ${1.6 + (i % 5) * 0.3}s linear ${(i % 9) * 0.08}s forwards`,
          }}
        />
      ))}
    </div>
  );
};
