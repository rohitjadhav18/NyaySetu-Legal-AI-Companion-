import { Brand, LogoMark } from '@/components/Brand';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export function AuthLayout({ register = false, children }) {
  return (
    <div className="auth-layout">
      <aside className="auth-panel" aria-label="About NyaySetu">
        <Link to="/" className="auth-brand"><Brand inverse /></Link>
        <div className="auth-panel-copy">
          <p className="auth-eyebrow">A clearer way forward</p>
          <p className="auth-statement">The law is complex.<br /><em>Understanding it<br />shouldn’t be.</em></p>
          <p className="auth-panel-description">A place to ask questions, understand documents, and explore your legal rights.</p>
        </div>
        <div className="auth-panel-footer">
          <span>Clarity. Confidence. NyaySetu.</span><LogoMark inverse className="h-5 w-5" />
        </div>
      </aside>
      <main className="auth-main">
        <div className="auth-form-container">
          <Link to="/" className="auth-brand auth-mobile-brand"><Brand /></Link>
          <div className="auth-form-heading">
            <p className="auth-eyebrow">{register ? 'Your next step' : 'Welcome to NyaySetu'}</p>
            <h1>{register ? 'Create your account.' : 'Welcome back.'}</h1>
            <p>{register ? 'Make room for clearer answers to your legal questions.' : 'Sign in to continue your conversations and saved work.'}</p>
          </div>
          {children}
          <p className="auth-switch">
            {register ? 'Already have an account?' : 'New to NyaySetu?'}{' '}
            <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}<ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
          </p>
          <p className="auth-footnote">Legal information, made easier to understand.</p>
        </div>
      </main>
    </div>
  );
}
