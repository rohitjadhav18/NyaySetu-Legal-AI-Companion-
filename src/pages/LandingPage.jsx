import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, MessageSquare, FileText, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Brand, LogoMark } from '@/components/Brand';
import { workspaceTools } from '@/lib/workspace';

export function LandingPage() {
  const signedIn = Boolean(localStorage.getItem('token'));
  const start = signedIn ? '/chat' : '/register';
  return (
    <main className="landing-page bg-white">
      <section className="landing-hero mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:py-24" aria-labelledby="hero-title">
        <div>
          <p className="section-eyebrow mb-6">Legal clarity. For everyone.</p>
          <h1 id="hero-title" className="editorial-heading hero-heading">A clearer path<br />through <em>the law.</em></h1>
          <p className="mt-7 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">Questions, documents, unfamiliar words. Find a place to make sense of them, one step at a time.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild className="h-12 gap-3 px-5"><Link to={start}>Ask NyaySetu<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
            <Button variant="outline" asChild className="h-12 px-5"><Link to="/rights">Explore your rights</Link></Button>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Available in English, हिन्दी, and मराठी.</p>
        </div>
        <div className="hero-preview rounded-2xl bg-neutral-950 p-5 text-white sm:p-7" aria-label="Illustrative preview of the legal assistant">
          <div className="mb-8 flex items-center justify-between gap-3"><Brand inverse /><span className="text-[10px] uppercase tracking-[.14em] text-neutral-400">An example</span></div>
          <div className="ml-5 rounded-xl border border-neutral-700 bg-neutral-900 p-5">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[.16em] text-neutral-400">Your question</p>
            <p className="text-base leading-relaxed">“Where do I start with this agreement?”</p>
          </div>
          <div className="mt-4 mr-5 rounded-xl bg-white p-5 text-neutral-950 sm:p-6">
            <div className="mb-4 flex items-center gap-2 text-xs font-semibold"><LogoMark className="h-5 w-5" />NyaySetu</div>
            <p className="font-serif text-2xl leading-tight">Start with a clearer picture.</p>
            <ul className="mt-5 space-y-3 text-sm text-neutral-600">
              {['Understand the wording', 'Review the key details', 'Prepare better questions'].map((text) => <li key={text} className="flex items-center gap-2"><Check className="h-3.5 w-3.5 shrink-0 text-neutral-950" aria-hidden="true" />{text}</li>)}
            </ul>
          </div>
          <div className="mt-7 flex items-center gap-2 text-xs text-neutral-400"><MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />A conversation is a good place to begin.</div>
        </div>
      </section>

      <div className="border-y bg-neutral-50">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 py-6 text-sm text-neutral-600 sm:grid-cols-3 sm:px-8">
          {[[MessageSquare, 'Your conversations, saved'], [FileText, 'Documents, made readable'], [Scale, 'Legal language, made simpler']].map(([Icon, text]) => <div key={text} className="flex items-center gap-3"><Icon className="h-4 w-4 shrink-0 text-neutral-950" aria-hidden="true" />{text}</div>)}
        </div>
      </div>

      <section id="tools" className="landing-section mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20" aria-labelledby="tools-title">
        <div className="mb-9 max-w-xl"><p className="section-eyebrow mb-4">One workspace. A little more clarity.</p><h2 id="tools-title" className="editorial-heading section-heading">The right place to start.</h2><p className="mt-4 text-sm leading-relaxed text-muted-foreground">Bring your question. Choose the tool that helps you take the next step.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaceTools.map(({ to, icon: Icon, title, description, action }, index) => <Link key={to} to={to} className="tool-card group flex min-w-0 flex-col rounded-xl border p-6 transition-colors hover:border-neutral-950 hover:bg-neutral-50">
            <div className="mb-7 flex items-center justify-between"><Icon className="h-5 w-5" aria-hidden="true" /><span className="text-xs text-neutral-500">0{index + 1}</span></div>
            <h3 className="text-base font-semibold">{title}</h3><p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
            <span className="mt-7 flex items-center justify-between gap-2 text-xs font-semibold">{action}<ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" /></span>
          </Link>)}
        </div>
      </section>

      <section id="how-it-works" className="landing-section border-y bg-neutral-50" aria-labelledby="steps-title">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20"><p className="section-eyebrow mb-4">A simple beginning</p><h2 id="steps-title" className="editorial-heading section-heading">From a question to a next step.</h2>
          <ol className="mt-10 grid gap-9 md:grid-cols-3">
            {[['Bring your question', 'Describe what you want to understand, or upload a document.'], ['Make sense of the details', 'Read the explanation, ask a follow-up, and explore unfamiliar terms.'], ['Keep moving forward', 'Return to your chats, keep case notes, or look for a lawyer.']].map(([title, description], index) => <li key={title} className="border-t border-neutral-300 pt-5"><span className="text-xs text-neutral-500">0{index + 1}</span><h3 className="mt-5 font-semibold">{title}</h3><p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="flex flex-col items-start justify-between gap-7 rounded-2xl bg-neutral-950 p-7 text-white sm:p-10 md:flex-row md:items-center"><div><p className="section-eyebrow mb-3 text-neutral-400">Your next step starts here</p><h2 className="editorial-heading section-heading">Start with a question.</h2></div><Button asChild className="h-12 bg-white px-5 text-neutral-950 hover:bg-neutral-200"><Link to={signedIn ? '/dashboard' : '/register'}>{signedIn ? 'Open your workspace' : 'Create your account'}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button></div>
      </section>
      <footer className="border-t"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center"><Link to="/" aria-label="NyaySetu home"><Brand /></Link><p className="max-w-md text-xs leading-relaxed text-muted-foreground">Legal information to help you prepare. Consult a qualified lawyer for advice on your situation.</p><span className="text-xs text-muted-foreground">© {new Date().getFullYear()} NyaySetu</span></div></footer>
    </main>
  );
}
