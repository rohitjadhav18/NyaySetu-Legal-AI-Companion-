import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import api, { apiError } from '@/lib/api';
import { AuthLayout } from '@/components/AuthLayout';

export function AuthForm({ mode }) {
  const register = mode === 'register';
  const navigate = useNavigate();
  const sendingRef = useRef(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sendingRef.current) return;
    sendingRef.current = true;
    setIsLoading(true);
    setError('');
    try {
      const { data } = await api.post(`/auth/${mode}`, { ...(register ? { name: name.trim() } : {}), email: email.trim(), password });
      localStorage.setItem('token', data.token);
      const next = new URLSearchParams(window.location.search).get('next');
      navigate(!register && next?.startsWith('/') && !next.startsWith('//') ? next : '/dashboard', { replace: true });
    } catch (err) {
      setError(apiError(err, register ? 'Unable to create your account. Please try again.' : 'Unable to sign in. Please try again.'));
    } finally {
      sendingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout register={register}>
      <form onSubmit={handleSubmit} className="auth-form" aria-busy={isLoading}>
        {register && <div className="auth-field">
          <label htmlFor="auth-name">Full name</label>
          <input id="auth-name" name="name" autoComplete="name" required maxLength={120}
            placeholder="Your full name" value={name} onChange={(event) => setName(event.target.value)} disabled={isLoading} />
        </div>}
        <div className="auth-field">
          <label htmlFor="auth-email">Email address</label>
          <input id="auth-email" name="email" type="email" autoComplete={register ? 'email' : 'username'} required maxLength={254}
            placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} disabled={isLoading} />
        </div>
        <div className="auth-field">
          <label htmlFor="auth-password">Password</label>
          <div className="auth-password">
            <input id="auth-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'}
              required minLength={register ? 8 : undefined} aria-describedby={register ? 'password-hint' : undefined}
              placeholder={register ? 'Create a password' : 'Enter your password'} value={password}
              onChange={(event) => setPassword(event.target.value)} disabled={isLoading} />
            <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}
              onClick={() => setShowPassword((value) => !value)} disabled={isLoading}>
              {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </button>
          </div>
          {register && <p id="password-hint">Use at least 8 characters.</p>}
        </div>
        {error && <p role="alert" className="auth-error">{error}</p>}
        <button className="auth-submit" type="submit" disabled={isLoading}>
          {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />{register ? 'Creating your account…' : 'Signing in…'}</> :
            <>{register ? 'Create account' : 'Sign in'}<ArrowRight className="h-4 w-4" aria-hidden="true" /></>}
        </button>
      </form>
    </AuthLayout>
  );
}
