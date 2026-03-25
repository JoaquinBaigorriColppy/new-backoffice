import { type HTMLAttributes, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 font-semibold font-heading tracking-tight transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary-100 text-primary-700 border border-primary-200',
        secondary: 'bg-surface-overlay text-text-secondary border border-border',
        success: 'bg-accent-50 text-accent-700 border border-accent-200',
        destructive: 'bg-danger-50 text-danger-700 border border-danger-200',
        warning: 'bg-warning-50 text-warning-700 border border-warning-200',
        outline: 'bg-transparent text-text-secondary border border-border-strong',
        info: 'bg-primary-50 text-primary-600 border border-primary-200',
      },
      size: {
        sm: 'px-2 py-0.5 text-[10px] rounded-md',
        default: 'px-2.5 py-1 text-xs rounded-lg',
        lg: 'px-3 py-1.5 text-sm rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

interface BadgeProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {
  icon?: ReactNode;
  dot?: boolean;
}

const dotColors: Record<string, string> = {
  default: 'bg-primary-500',
  secondary: 'bg-text-muted',
  success: 'bg-accent-500',
  destructive: 'bg-danger-500',
  warning: 'bg-warning-500',
  outline: 'bg-text-muted',
  info: 'bg-primary-500',
};

function Badge({ className, variant, size, icon, dot, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot && (
        <span className={cn('h-1.5 w-1.5 rounded-full animate-pulse', dotColors[variant ?? 'default'])} />
      )}
      {icon && <span className="shrink-0 [&>svg]:h-3 [&>svg]:w-3">{icon}</span>}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
export type { BadgeProps };
