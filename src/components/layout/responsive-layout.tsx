'use client';

import { cn } from '@/lib/utils';

interface ResponsiveLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  className?: string;
}

export function ResponsiveLayout({ children, sidebar, className }: ResponsiveLayoutProps) {
  return (
    <div className={cn('min-h-screen bg-background', className)}>
      {/* Mobile: Stack vertically, Desktop: Side by side */}
      <div className="flex flex-col lg:flex-row">
        {sidebar && (
          <aside className="w-full lg:w-80 lg:min-h-screen border-b lg:border-b-0 lg:border-r border-border bg-surface p-4">
            {sidebar}
          </aside>
        )}
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
