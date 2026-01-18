'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

// Logo component
function Logo() {
  return (
    <div className="flex items-center gap-3 justify-center mb-8">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{
          backgroundColor: 'var(--gold)',
          borderRadius: '10px 10px 10px 4px',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
          <rect x="3" y="5" width="10" height="1.5" rx="0.75" fill="var(--background)" />
          <rect x="3" y="8" width="7" height="1.5" rx="0.75" fill="var(--background)" />
        </svg>
      </div>
      <span
        className="text-2xl text-text-primary"
        style={{ fontFamily: 'var(--font-instrument-serif)' }}
      >
        Feedback
      </span>
    </div>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (!error) {
      setSent(true);
    }
    setLoading(false);
  }

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center" padding="lg">
          <Logo />
          <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-5">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-gold">
              <path d="M3 8L10.89 13.26C11.2187 13.4793 11.6049 13.5963 12 13.5963C12.3951 13.5963 12.7813 13.4793 13.11 13.26L21 8M5 19H19C20.1046 19 21 18.1046 21 17V7C21 5.89543 20.1046 5 19 5H5C3.89543 5 3 5.89543 3 7V17C3 18.1046 3.89543 19 5 19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1
            className="text-2xl text-text-primary mb-3"
            style={{ fontFamily: 'var(--font-instrument-serif)' }}
          >
            Check your email
          </h1>
          <p className="text-text-muted mb-2">
            We sent a magic link to
          </p>
          <p className="text-text-primary font-medium">
            {email}
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-md w-full" padding="lg">
        <Logo />
        <div className="text-center mb-8">
          <h1
            className="text-2xl text-text-primary mb-2"
            style={{ fontFamily: 'var(--font-instrument-serif)' }}
          >
            Welcome back
          </h1>
          <p className="text-text-muted">
            Sign in to manage your feedback projects
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            type="email"
            label="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
          <Button type="submit" fullWidth disabled={loading}>
            {loading ? 'Sending...' : 'Send Magic Link'}
          </Button>
        </form>
        <p className="text-center text-text-muted text-sm mt-6">
          We&apos;ll send you a magic link to sign in
        </p>
      </Card>
    </div>
  );
}