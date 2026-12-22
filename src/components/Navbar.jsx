import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Brand } from '@/components/Brand';
import { Button } from '@/components/ui/button';

export function Navbar() {
  const signedIn = Boolean(localStorage.getItem('token'));
  return (
    <header className="public-header sticky top-0 z-40 border-b bg-white/95">
      <nav aria-label="Main navigation" className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
        <Link to="/" aria-label="NyaySetu home"><Brand /></Link>
        <div className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <a href="#tools" className="hover:text-foreground">What you can do</a>
          <a href="#how-it-works" className="hover:text-foreground">How it works</a>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {!signedIn && <Link to="/login" className="px-2 py-2 text-sm font-medium hover:underline underline-offset-4">Sign in</Link>}
          <Button asChild className="h-10 px-3 sm:px-4"><Link to={signedIn ? '/dashboard' : '/register'}>
            {signedIn ? 'Your workspace' : 'Get started'}<ArrowUpRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
          </Link></Button>
        </div>
      </nav>
    </header>
  );
}
