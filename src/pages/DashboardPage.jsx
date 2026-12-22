import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MessageSquare, Plus, BookOpen, Clock3 } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { LogoMark } from '@/components/Brand';
import { Button } from '@/components/ui/button';
import { workspaceTools } from '@/lib/workspace';
import api, { apiError } from '@/lib/api';

export function DashboardPage() {
  const [threads, setThreads] = useState([]);
  const [caseCount, setCaseCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    Promise.allSettled([api.get('/chat/threads', { signal: controller.signal }), api.get('/cases', { signal: controller.signal })])
      .then(([chats, cases]) => {
        if (!active) return;
        if (chats.status === 'fulfilled') setThreads(chats.value.data.threads);
        else setError(apiError(chats.reason, 'Unable to load recent conversations.'));
        setCaseCount(cases.status === 'fulfilled' ? cases.value.data.length : null);
        setLoading(false);
      });
    return () => { active = false; controller.abort(); };
  }, [attempt]);

  return (
    <AppLayout pageTitle="Your workspace">
      <main className="dashboard-main p-5 sm:p-7 lg:p-9">
        <div className="mx-auto max-w-6xl space-y-8">
          <div><p className="section-eyebrow mb-3">A little clarity goes a long way</p><h2 className="editorial-heading dashboard-heading">Where would you like to begin?</h2><p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">Ask a new question, make sense of a document, or pick up where you left off.</p></div>
          <div className="grid gap-5 xl:grid-cols-[1.15fr_1fr]">
            <section className="flex min-w-0 flex-col rounded-xl bg-neutral-950 p-6 text-white sm:p-8" aria-labelledby="start-chat-title">
              <div className="flex items-center gap-3"><LogoMark inverse /><span className="text-xs font-medium text-neutral-300">Your legal assistant</span></div>
              <h3 id="start-chat-title" className="mt-8 max-w-sm font-serif text-3xl leading-tight sm:text-4xl">A clearer answer starts<br className="hidden sm:block" /> with your question.</h3>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-300">Tell NyaySetu what you’re trying to understand. There’s no need to know the legal terms.</p>
              <Button asChild className="mt-7 h-11 w-fit bg-white px-4 text-neutral-950 hover:bg-neutral-200"><Link to="/chat"><Plus className="h-4 w-4" aria-hidden="true" />New conversation</Link></Button>
              <p className="mt-6 text-xs text-neutral-400">English · हिन्दी · मराठी</p>
            </section>
            <section className="flex min-w-0 flex-col rounded-xl border bg-white p-5 sm:p-6" aria-labelledby="recent-title">
              <div className="flex flex-wrap items-center justify-between gap-3"><h3 id="recent-title" className="font-semibold">Recent conversations</h3><Link to="/chat" className="inline-flex items-center gap-1 py-1 text-xs font-medium text-muted-foreground hover:text-foreground">View all<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link></div>
              <div className="mt-5 flex flex-1 flex-col" aria-busy={loading}>
                {loading ? <div role="status" className="space-y-3"><span className="sr-only">Loading your workspace…</span>{[1, 2, 3].map((id) => <div key={id} className="h-16 animate-pulse rounded-lg bg-neutral-100" />)}</div> : error ?
                  <div className="my-auto space-y-4 py-5"><p role="alert" className="text-sm leading-relaxed text-muted-foreground">{error}</p><Button size="sm" variant="outline" onClick={() => setAttempt((value) => value + 1)}>Try again</Button></div> : threads.length ?
                    <div className="divide-y">{threads.slice(0, 3).map((thread) => <Link key={thread.threadId} to={`/chat?threadId=${thread.threadId}`} className="group flex min-w-0 items-center gap-3 rounded-lg py-4 transition-colors hover:bg-neutral-50">
                      <MessageSquare className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden="true" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium" title={thread.title}>{thread.title}</p><time dateTime={thread.updatedAt} className="mt-1 block text-xs text-muted-foreground">{new Date(thread.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</time></div><ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-500 group-hover:text-neutral-950" aria-hidden="true" />
                    </Link>)}</div> : <div className="my-auto py-8"><Clock3 className="mb-4 h-6 w-6 text-neutral-500" aria-hidden="true" /><p className="text-sm font-medium">A fresh start.</p><p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">Your conversations will appear here when you start chatting.</p><Link to="/chat" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">Ask your first question<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>}
              </div>
              <Link to="/cases" className="mt-5 flex items-center justify-between gap-3 border-t pt-4 text-xs text-muted-foreground"><span className="flex items-center gap-2"><BookOpen className="h-4 w-4" aria-hidden="true" />{loading ? 'Your case notes' : caseCount === null ? 'Open your case notes' : `${caseCount} saved case ${caseCount === 1 ? 'note' : 'notes'}`}</span><ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /></Link>
            </section>
          </div>
          <section aria-labelledby="workspace-tools-title"><div className="mb-4 flex items-center justify-between gap-3"><h3 id="workspace-tools-title" className="font-semibold">Explore your tools</h3><span className="hidden text-xs text-muted-foreground sm:block">All in one place</span></div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{workspaceTools.filter(({ to }) => to !== '/chat').map(({ to, icon: Icon, title, description }) => <Link key={to} to={to} className="tool-card group flex min-w-0 flex-col rounded-xl border bg-white p-5 transition-colors hover:border-neutral-950"><div className="mb-5 flex items-center justify-between"><Icon className="h-5 w-5" aria-hidden="true" /><ArrowUpRight className="h-4 w-4 text-neutral-400 group-hover:text-neutral-950" aria-hidden="true" /></div><h4 className="text-sm font-semibold">{title}</h4><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p></Link>)}</div>
          </section>
          <p className="pb-2 text-xs leading-relaxed text-muted-foreground">A workspace to help you prepare. Consult a qualified lawyer for advice on your situation.</p>
        </div>
      </main>
    </AppLayout>
  );
}
