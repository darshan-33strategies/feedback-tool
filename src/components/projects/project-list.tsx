'use client';

import { Card } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

interface Project {
  id: string;
  name: string;
  mode: string;
  created_at: string;
  updated_at?: string;
  screens: { count: number }[];
  responses: { count: number }[];
}

interface ProjectListProps {
  projects: Project[];
}

// Badge component
function Badge({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'purple' | 'active' }) {
  const variants = {
    default: 'bg-surface-elevated text-text-muted',
    purple: 'bg-purple-500/10 text-purple-400',
    active: 'bg-gold/10 text-gold',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}

export function ProjectList({ projects }: ProjectListProps) {
  if (projects.length === 0) {
    return (
      <Card className="text-center py-16">
        <div className="text-4xl mb-4">📁</div>
        <p className="text-text-muted mb-2">No projects yet</p>
        <p className="text-text-secondary text-sm">
          Create your first project to start collecting feedback
        </p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {projects.map((project) => {
        const screensCount = project.screens?.[0]?.count || 0;
        const responsesCount = project.responses?.[0]?.count || 0;
        const isActive = responsesCount > 0;
        const updatedAt = project.updated_at || project.created_at;

        return (
          <Link key={project.id} href={`/projects/${project.id}`}>
            <Card interactive padding="lg" className="group">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Title and Mode Badge */}
                  <div className="flex items-center gap-3 mb-2">
                    <h2
                      className="text-xl text-text-primary group-hover:text-gold transition-colors"
                      style={{ fontFamily: 'var(--font-instrument-serif)' }}
                    >
                      {project.name}
                    </h2>
                    <Badge variant={project.mode === 'advanced' ? 'purple' : 'default'}>
                      {project.mode === 'advanced' ? '⚡ JSX' : '🖼️ Images'}
                    </Badge>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 text-sm text-text-muted">
                    <span>
                      {project.mode === 'advanced' ? '1 component' : `${screensCount} screens`}
                    </span>
                    <span>{responsesCount} responses</span>
                    <span>Updated {formatDistanceToNow(new Date(updatedAt), { addSuffix: true })}</span>
                  </div>
                </div>

                {/* Status Badge */}
                <Badge variant={isActive ? 'active' : 'default'}>
                  {isActive ? 'Collecting' : 'Draft'}
                </Badge>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
