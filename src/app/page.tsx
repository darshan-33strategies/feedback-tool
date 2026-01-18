'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// Logo component
function Logo({ size = 'default' }: { size?: 'default' | 'large' }) {
  const iconSize = size === 'large' ? 'w-12 h-12' : 'w-8 h-8';
  const textSize = size === 'large' ? 'text-2xl' : 'text-lg';
  const svgSize = size === 'large' ? 20 : 16;

  return (
    <div className="flex items-center gap-3">
      <div
        className={`${iconSize} rounded-lg flex items-center justify-center`}
        style={{
          backgroundColor: 'var(--gold)',
          borderRadius: size === 'large' ? '12px 12px 12px 4px' : '8px 8px 8px 3px',
        }}
      >
        <svg width={svgSize} height={svgSize} viewBox="0 0 16 16" fill="none">
          <rect x="3" y="5" width="10" height="1.5" rx="0.75" fill="var(--background)" />
          <rect x="3" y="8" width="7" height="1.5" rx="0.75" fill="var(--background)" />
        </svg>
      </div>
      <span
        className={`${textSize} text-text-primary`}
        style={{ fontFamily: 'var(--font-instrument-serif)' }}
      >
        Feedback
      </span>
    </div>
  );
}

// Animated device frame with mock annotations
function InteractiveDemo() {
  const [activeAnnotation, setActiveAnnotation] = useState<number | null>(null);
  const [showAnnotations, setShowAnnotations] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowAnnotations(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const annotations = [
    { x: 25, y: 20, type: 'love', icon: '❤️', text: 'Love this header design!' },
    { x: 70, y: 45, type: 'suggestion', icon: '💡', text: 'Could add more contrast here' },
    { x: 40, y: 75, type: 'issue', icon: '⚠️', text: 'Button feels too small on mobile' },
  ];

  const colors: Record<string, string> = {
    love: '#ec4899',
    suggestion: '#f59e0b',
    issue: '#ef4444',
  };

  return (
    <div className="relative">
      {/* Device Frame */}
      <div
        className="relative mx-auto w-[280px] rounded-[40px] p-3 shadow-2xl"
        style={{
          background: 'linear-gradient(145deg, #2a2a2e, #1a1a1c)',
          boxShadow: '0 50px 100px -20px rgba(0, 0, 0, 0.5), 0 30px 60px -30px rgba(0, 0, 0, 0.5)',
        }}
      >
        {/* Notch */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full z-10" />

        {/* Screen */}
        <div
          className="relative rounded-[32px] overflow-hidden bg-background"
          style={{ aspectRatio: '9/19.5' }}
        >
          {/* Mock App Screen */}
          <div className="absolute inset-0 p-4 flex flex-col">
            {/* Mock Header */}
            <div className="h-8 bg-surface-elevated rounded-lg mb-3" />

            {/* Mock Content */}
            <div className="flex-1 space-y-3">
              <div className="h-24 bg-surface rounded-xl" />
              <div className="h-4 bg-surface-elevated rounded w-3/4" />
              <div className="h-4 bg-surface-elevated rounded w-1/2" />
              <div className="h-16 bg-surface rounded-xl mt-4" />
              <div className="h-4 bg-surface-elevated rounded w-2/3" />
            </div>

            {/* Mock Button */}
            <div className="h-12 bg-gold/20 rounded-xl mt-4" />
          </div>

          {/* Annotations */}
          {showAnnotations &&
            annotations.map((ann, idx) => (
              <div
                key={idx}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300"
                style={{
                  left: `${ann.x}%`,
                  top: `${ann.y}%`,
                  transform: `translate(-50%, -50%) scale(${activeAnnotation === idx ? 1.2 : 1})`,
                  opacity: showAnnotations ? 1 : 0,
                  transitionDelay: `${idx * 150}ms`,
                }}
                onMouseEnter={() => setActiveAnnotation(idx)}
                onMouseLeave={() => setActiveAnnotation(null)}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-lg animate-pulse"
                  style={{
                    backgroundColor: colors[ann.type],
                    boxShadow: `0 4px 20px ${colors[ann.type]}60`,
                    animationDuration: '2s',
                  }}
                >
                  {ann.icon}
                </div>

                {/* Tooltip */}
                {activeAnnotation === idx && (
                  <div
                    className="absolute left-10 top-1/2 -translate-y-1/2 px-3 py-2 rounded-lg text-xs text-white whitespace-nowrap z-20"
                    style={{ backgroundColor: colors[ann.type] }}
                  >
                    {ann.text}
                    <div
                      className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 rotate-45"
                      style={{ backgroundColor: colors[ann.type] }}
                    />
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>

      {/* Decorative elements */}
      <div
        className="absolute -z-10 w-64 h-64 rounded-full blur-[100px] opacity-30"
        style={{ background: 'var(--gold)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
      />
    </div>
  );
}

// Feature card component
function FeatureCard({
  icon,
  title,
  description,
  color,
}: {
  icon: string;
  title: string;
  description: string;
  color: string;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative p-6 rounded-2xl border border-border bg-surface transition-all duration-300 group cursor-default"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hovered ? `0 20px 40px -20px ${color}30` : 'none',
      }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 transition-transform duration-300"
        style={{
          backgroundColor: `${color}15`,
          transform: hovered ? 'scale(1.1)' : 'scale(1)',
        }}
      >
        {icon}
      </div>
      <h3
        className="text-lg text-text-primary mb-2 group-hover:text-gold transition-colors"
        style={{ fontFamily: 'var(--font-instrument-serif)' }}
      >
        {title}
      </h3>
      <p className="text-sm text-text-muted leading-relaxed">{description}</p>
    </div>
  );
}

// How it works step
function Step({
  number,
  title,
  description,
  isLast,
}: {
  number: number;
  title: string;
  description: string;
  isLast?: boolean;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium"
          style={{ backgroundColor: 'var(--gold)', color: 'var(--background)' }}
        >
          {number}
        </div>
        {!isLast && <div className="w-px flex-1 bg-border mt-2" />}
      </div>
      <div className={`pb-8 ${isLast ? '' : ''}`}>
        <h4
          className="text-lg text-text-primary mb-1"
          style={{ fontFamily: 'var(--font-instrument-serif)' }}
        >
          {title}
        </h4>
        <p className="text-sm text-text-muted">{description}</p>
      </div>
    </div>
  );
}

// Stats counter with animation
function AnimatedStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div
        className="text-4xl md:text-5xl text-gold mb-2"
        style={{ fontFamily: 'var(--font-instrument-serif)' }}
      >
        {value}
      </div>
      <div className="text-sm text-text-muted">{label}</div>
    </div>
  );
}

export default function HomePage() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          backgroundColor: scrollY > 50 ? 'rgba(9, 9, 11, 0.9)' : 'transparent',
          backdropFilter: scrollY > 50 ? 'blur(20px)' : 'none',
          borderBottom: scrollY > 50 ? '1px solid var(--border)' : 'none',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 bg-gold text-background rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-gold/20 transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background gradient */}
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(212, 168, 75, 0.15), transparent)',
          }}
        />

        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left content */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 border border-gold/20 text-gold text-sm mb-6">
                <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
                Now in public beta
              </div>

              <h1
                className="text-4xl md:text-5xl lg:text-6xl text-text-primary leading-tight mb-6"
                style={{ fontFamily: 'var(--font-instrument-serif)' }}
              >
                Collect{' '}
                <span className="text-gold">visual feedback</span>{' '}
                on your designs
              </h1>

              <p className="text-lg text-text-muted mb-8 max-w-lg mx-auto lg:mx-0">
                Let testers annotate directly on your prototypes. Get precise, contextual feedback
                with pinpoint accuracy on every screen.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  href="/login"
                  className="px-8 py-4 bg-gold text-background rounded-xl font-medium hover:shadow-xl hover:shadow-gold/20 transition-all text-center"
                >
                  Start Free
                </Link>
                <a
                  href="#how-it-works"
                  className="px-8 py-4 bg-surface border border-border text-text-primary rounded-xl font-medium hover:bg-surface-elevated transition-all text-center"
                >
                  See How It Works
                </a>
              </div>

              <p className="text-sm text-text-muted mt-6">
                No credit card required
              </p>
            </div>

            {/* Right - Interactive Demo */}
            <div className="flex justify-center lg:justify-end">
              <InteractiveDemo />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-6 border-y border-border bg-surface/50">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-8">
          <AnimatedStat value="2x" label="Faster iteration cycles" />
          <AnimatedStat value="100%" label="Contextual feedback" />
          <AnimatedStat value="0" label="Lost feedback items" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2
              className="text-3xl md:text-4xl text-text-primary mb-4"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              Everything you need for better feedback
            </h2>
            <p className="text-text-muted max-w-2xl mx-auto">
              Powerful tools to collect, organize, and act on design feedback from your team and
              stakeholders.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon="📍"
              title="Point & Click Annotations"
              description="Testers click anywhere on your screens to leave precise feedback exactly where it matters."
              color="#D4A84B"
            />
            <FeatureCard
              icon="⚡"
              title="Interactive Prototypes"
              description="Upload JSX components for fully interactive prototypes with real state and logic."
              color="#a855f7"
            />
            <FeatureCard
              icon="📱"
              title="Device Frame Preview"
              description="See your designs in realistic device frames. Mobile, tablet, and desktop supported."
              color="#3b82f6"
            />
            <FeatureCard
              icon="❓"
              title="Custom Questions"
              description="Add rating scales, multiple choice, and open-ended questions linked to specific screens."
              color="#ec4899"
            />
            <FeatureCard
              icon="📊"
              title="Response Dashboard"
              description="View all feedback in one place with filtering, sorting, and export capabilities."
              color="#10b981"
            />
            <FeatureCard
              icon="🔗"
              title="Shareable Links"
              description="Generate unique links for each project. No account required for testers."
              color="#f59e0b"
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-6 bg-surface/30">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2
                className="text-3xl md:text-4xl text-text-primary mb-4"
                style={{ fontFamily: 'var(--font-instrument-serif)' }}
              >
                Get started in minutes
              </h2>
              <p className="text-text-muted mb-10">
                From upload to feedback in three simple steps. No complex setup required.
              </p>

              <div>
                <Step
                  number={1}
                  title="Upload your designs"
                  description="Drag and drop your screen images or paste your JSX component code for interactive prototypes."
                />
                <Step
                  number={2}
                  title="Share with testers"
                  description="Copy your unique project link and send it to anyone. No sign-up required for testers."
                />
                <Step
                  number={3}
                  title="Collect insights"
                  description="Watch feedback roll in with precise annotations, ratings, and comments organized by screen."
                  isLast
                />
              </div>
            </div>

            {/* Visual representation */}
            <div className="relative">
              <div className="bg-surface border border-border rounded-2xl p-6 shadow-xl">
                {/* Mock dashboard */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-3 h-3 rounded-full bg-error/50" />
                  <div className="w-3 h-3 rounded-full bg-gold/50" />
                  <div className="w-3 h-3 rounded-full bg-green-500/50" />
                  <div className="flex-1 h-6 bg-surface-elevated rounded ml-4" />
                </div>

                {/* Mock stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[
                    { value: '24', label: 'Responses' },
                    { value: '4.5', label: 'Avg Rating' },
                    { value: '87%', label: 'Completion' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-surface-elevated rounded-xl p-4 text-center">
                      <div className="text-xl text-gold" style={{ fontFamily: 'var(--font-instrument-serif)' }}>
                        {stat.value}
                      </div>
                      <div className="text-xs text-text-muted">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Mock screen thumbnails */}
                <div className="grid grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="aspect-[9/16] bg-surface-elevated rounded-lg relative overflow-hidden"
                    >
                      <div className="absolute inset-2 flex flex-col gap-1">
                        <div className="h-2 bg-border rounded" />
                        <div className="h-2 bg-border rounded w-3/4" />
                        <div className="flex-1 bg-border/50 rounded mt-1" />
                      </div>
                      {i <= 2 && (
                        <div
                          className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center text-[8px]"
                          style={{ backgroundColor: i === 1 ? '#ec4899' : '#f59e0b' }}
                        >
                          {i === 1 ? '3' : '1'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Decorative */}
              <div
                className="absolute -z-10 w-48 h-48 rounded-full blur-[80px] opacity-20"
                style={{ background: 'var(--gold)', bottom: '-20%', right: '-10%' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Two Modes Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2
              className="text-3xl md:text-4xl text-text-primary mb-4"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              Two modes, endless possibilities
            </h2>
            <p className="text-text-muted max-w-2xl mx-auto">
              Choose the workflow that fits your needs
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Simple Mode */}
            <div className="p-8 rounded-2xl border-2 border-border bg-surface hover:border-gold/30 transition-colors group">
              <div className="w-14 h-14 rounded-2xl bg-gold/10 flex items-center justify-center text-3xl mb-6">
                🖼️
              </div>
              <h3
                className="text-2xl text-text-primary mb-3 group-hover:text-gold transition-colors"
                style={{ fontFamily: 'var(--font-instrument-serif)' }}
              >
                Simple Mode
              </h3>
              <p className="text-text-muted mb-6">
                Upload image screens for quick feedback on static designs. Perfect for early concepts,
                wireframes, and high-fidelity mockups.
              </p>
              <ul className="space-y-3">
                {['Drag & drop images', 'Reorder screens easily', 'Quick to set up'].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-text-secondary">
                    <span className="w-5 h-5 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center text-xs">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Advanced Mode */}
            <div className="p-8 rounded-2xl border-2 border-border bg-surface hover:border-purple-400/30 transition-colors group">
              <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center text-3xl mb-6">
                ⚡
              </div>
              <h3
                className="text-2xl text-text-primary mb-3 group-hover:text-purple-400 transition-colors"
                style={{ fontFamily: 'var(--font-instrument-serif)' }}
              >
                Advanced Mode
              </h3>
              <p className="text-text-muted mb-6">
                Upload React/JSX components for fully interactive prototypes. Test real user flows
                with working state and logic.
              </p>
              <ul className="space-y-3">
                {['Full interactivity', 'Real React components', 'Dynamic state & logic'].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-text-secondary">
                    <span className="w-5 h-5 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center text-xs">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div
            className="relative rounded-3xl p-12 text-center overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, var(--surface) 0%, rgba(212, 168, 75, 0.1) 100%)',
              border: '1px solid var(--border)',
            }}
          >
            <div
              className="absolute inset-0 -z-10 opacity-30"
              style={{
                background:
                  'radial-gradient(circle at 30% 50%, rgba(212, 168, 75, 0.2), transparent 50%)',
              }}
            />

            <h2
              className="text-3xl md:text-4xl text-text-primary mb-4"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              Ready to get better feedback?
            </h2>
            <p className="text-text-muted mb-8 max-w-lg mx-auto">
              Join designers and product teams who are already collecting more actionable feedback
              with precise visual annotations.
            </p>

            <Link
              href="/login"
              className="inline-flex px-8 py-4 bg-gold text-background rounded-xl font-medium hover:shadow-xl hover:shadow-gold/20 transition-all"
            >
              Get Started for Free
            </Link>

            <p className="text-sm text-text-muted mt-6">No credit card required</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <Logo />

            <div className="flex items-center gap-8 text-sm text-text-muted">
              <Link href="/login" className="hover:text-text-primary transition-colors">
                Sign In
              </Link>
              <Link href="/dashboard" className="hover:text-text-primary transition-colors">
                Dashboard
              </Link>
            </div>

            <p className="text-sm text-text-muted">
              &copy; {new Date().getFullYear()} Feedback. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
