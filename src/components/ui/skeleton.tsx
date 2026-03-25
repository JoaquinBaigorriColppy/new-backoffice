import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-lg bg-gradient-to-r from-surface-inset via-primary-100/20 to-surface-inset bg-[length:200%_100%] animate-shimmer',
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
