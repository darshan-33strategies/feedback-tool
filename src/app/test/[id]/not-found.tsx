import Link from 'next/link';
import { Card } from '@/components/ui/card';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center">
        <h1 className="text-2xl font-serif text-text-primary mb-2">Project Not Found</h1>
        <p className="text-text-muted mb-4">
          This feedback link may be invalid or the project has been removed.
        </p>
        <Link href="/" className="text-gold hover:underline">
          Go to homepage
        </Link>
      </Card>
    </div>
  );
}