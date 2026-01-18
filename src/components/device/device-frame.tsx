import { cn } from '@/lib/utils';

interface DeviceFrameProps {
  children: React.ReactNode;
  className?: string;
}

export function DeviceFrame({ children, className }: DeviceFrameProps) {
  return (
    <div className={cn('relative', className)}>
      {/* Device bezel */}
      <div className="bg-zinc-900 rounded-[3rem] p-3 shadow-2xl">
        {/* Dynamic Island */}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-7 bg-black rounded-full z-10" />

        {/* Screen */}
        <div className="bg-black rounded-[2.5rem] overflow-hidden">
          <div className="pt-12 pb-6">
            {children}
          </div>
        </div>

        {/* Home Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/30 rounded-full" />
      </div>
    </div>
  );
}