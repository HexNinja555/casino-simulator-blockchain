import React, { useMemo, useState } from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import { faqArticles, supportCategories } from '@/data/content';
import { useCasino } from '@/contexts/CasinoContext';
import { Panel, Pill, PrimaryButton, GhostButton, SectionHeading, EmptyState } from '@/components/common/Ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fmtDateTime } from '@/lib/format';
import { Search, LifeBuoy, MessageSquare, Send } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export const SupportPage: React.FC = () => {
  const { pathname } = useLocation();
  const { slug } = useParams();
  const { tickets, createTicket, prefs } = useCasino();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [subject, setSubject] = useState('');
  const [ticketCat, setTicketCat] = useState(supportCategories[0]);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [smsOptIn, setSmsOptIn] = useState(true);
  const [chat, setChat] = useState<{ from: 'you' | 'agent'; body: string }[]>([
    { from: 'agent', body: 'Hi! This is the NovaVault simulator chat. Ask about credits, Devnet wallets, fairness or responsible play.' },
  ]);
  const [chatInput, setChatInput] = useState('');

  const article = slug ? faqArticles.find((a) => a.slug === slug) : null;

  const filtered = useMemo(() => faqArticles.filter((a) =>
    (category === 'All' || a.category === category) &&
    (!query || a.question.toLowerCase().includes(query.toLowerCase()) || a.answer.toLowerCase().includes(query.toLowerCase()))
  ), [query, category]);

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) { toast.error('Add a subject and a message'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error('Enter a valid email so we can reply'); return; }
    try {
      await fetch('https://famous.ai/api/crm/6a684ec61ff0ca42636b6e06/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email, name: prefs.alias,
          phone: phone.trim() ? phone.trim() : undefined,
          sms_opt_in: smsOptIn === true,
          source: 'contact-form',
          tags: ['support', 'casino-simulator'],
        }),
      });
    } catch { /* non-blocking */ }
    createTicket({ subject, category: ticketCat, message });
    setSubject(''); setMessage('');
    toast.success('Ticket created', { description: 'A simulator agent will respond in the ticket thread.' });
  };

  const sendChat = () => {
    if (!chatInput.trim()) return;
    const q = chatInput;
    setChat((c) => [...c, { from: 'you', body: q }]);
    setChatInput('');
    setTimeout(() => {
      const match = faqArticles.find((a) => q.toLowerCase().split(' ').some((w) => w.length > 4 && a.question.toLowerCase().includes(w)));
      setChat((c) => [...c, { from: 'agent', body: match ? match.answer : 'I could not match that to an article. Try the FAQ search or open a ticket and a simulator agent will follow up.' }]);
    }, 700);
  };

  if (article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Link to="/support" className="text-xs text-slate-500 hover:text-white">← Support centre</Link>
        <Panel className="mt-4 p-6">
          <Pill tone="violet">{article.category}</Pill>
          <h1 className="mt-3 font-display text-2xl font-bold text-white">{article.question}</h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">{article.answer}</p>
          <div className="mt-6 flex gap-2">
            <GhostButton onClick={() => toast.success('Thanks for the feedback')}>This helped</GhostButton>
            <Link to="/support"><GhostButton>Back to articles</GhostButton></Link>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Help" title="Support centre"
        subtitle="Fifteen practical articles, a live-chat simulator and a ticket system with status tracking." />

      <Tabs defaultValue={pathname.includes('tickets') ? 'tickets' : 'faq'}>
        <TabsList className="mb-6 grid w-full max-w-lg grid-cols-3 bg-white/[0.04]">
          <TabsTrigger value="faq" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Articles</TabsTrigger>
          <TabsTrigger value="chat" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Live chat</TabsTrigger>
          <TabsTrigger value="tickets" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Tickets</TabsTrigger>
        </TabsList>

        <TabsContent value="faq">
          <Panel className="mb-4 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search help articles…" aria-label="Search help"
                className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {['All', ...supportCategories].map((c) => (
                <button key={c} onClick={() => setCategory(c)}
                  className={cn('rounded-lg border px-3 py-1.5 text-xs font-medium transition',
                    category === c ? 'border-[#8b5cf6] bg-[#8b5cf6]/20 text-white' : 'border-white/10 text-slate-400 hover:text-white')}>
                  {c}
                </button>
              ))}
            </div>
          </Panel>

          {filtered.length === 0 ? (
            <EmptyState title="No articles matched" body="Try a broader term, or open a ticket and an agent will help."
              icon={<LifeBuoy className="h-6 w-6" />} />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filtered.map((a) => (
                <Link key={a.id} to={`/support/articles/${a.slug}`}>
                  <Panel className="h-full p-4 transition hover:-translate-y-1 hover:border-[#8b5cf6]/40">
                    <Pill>{a.category}</Pill>
                    <p className="mt-2 font-semibold text-white">{a.question}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">{a.answer}</p>
                  </Panel>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="chat">
          <Panel className="flex h-[440px] flex-col p-4">
            <div className="flex-1 space-y-3 overflow-y-auto pr-1">
              {chat.map((c, i) => (
                <div key={i} className={cn('max-w-[85%] rounded-2xl px-4 py-2.5 text-sm',
                  c.from === 'you' ? 'ml-auto bg-[#8b5cf6] text-white' : 'bg-white/[0.05] text-slate-200')}>
                  {c.body}
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendChat()}
                placeholder="Ask about credits, Devnet, fairness…" aria-label="Chat message"
                className="flex-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
              <PrimaryButton onClick={sendChat}><Send className="h-4 w-4" /></PrimaryButton>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="tickets">
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel className="p-5">
              <h3 className="font-display text-lg font-bold text-white">Open a ticket</h3>
              <form onSubmit={submitTicket} className="mt-4 space-y-3">
                <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" aria-label="Subject"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
                <select value={ticketCat} onChange={(e) => setTicketCat(e.target.value)} aria-label="Category"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-[#8b5cf6]">
                  {supportCategories.map((c) => <option key={c}>{c}</option>)}
                </select>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" aria-label="Email"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number (optional)" aria-label="Phone number"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
                <label className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                  <input type="checkbox" checked={smsOptIn} onChange={(e) => setSmsOptIn(e.target.checked)} className="mt-0.5 h-3.5 w-3.5 accent-[#8b5cf6]" />
                  <span>Text me updates. Msg &amp; data rates may apply. Reply STOP to unsubscribe.</span>
                </label>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} placeholder="Describe what happened, including any request id shown in an error panel." aria-label="Message"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
                <PrimaryButton type="submit" className="w-full"><MessageSquare className="h-4 w-4" /> Submit ticket</PrimaryButton>
              </form>
            </Panel>

            <Panel className="p-5">
              <h3 className="font-display text-lg font-bold text-white">Your tickets</h3>
              {tickets.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No tickets yet. Anything you submit will appear here with a live status.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {tickets.map((t) => (
                    <div key={t.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-white">{t.subject}</p>
                        <Pill tone={t.status === 'Resolved' ? 'green' : t.status === 'In progress' ? 'amber' : 'violet'}>{t.status}</Pill>
                      </div>
                      <p className="num text-[11px] text-slate-500">{t.id} · {t.category} · {fmtDateTime(t.createdAt)}</p>
                      <p className="mt-2 text-xs text-slate-400">{t.message}</p>
                      <div className="mt-2 space-y-1.5">
                        {t.replies.map((r, i) => (
                          <p key={i} className="rounded-lg bg-black/30 p-2 text-xs text-slate-300"><span className="text-[#14f1d9]">{r.from === 'agent' ? 'Agent' : 'You'}:</span> {r.body}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SupportPage;
