import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold',
    'transition-all duration-200 ease-out',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-50',
    'active:scale-[0.97] active:transition-none',
    'font-heading tracking-tight',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'bg-gradient-to-b from-primary-500 to-primary-700 text-white',
          'shadow-[0_1px_2px_rgb(102_51_204/0.3),inset_0_1px_0_rgb(255_255_255/0.15)]',
          'hover:from-primary-400 hover:to-primary-600 hover:shadow-[0_4px_12px_rgb(102_51_204/0.3),inset_0_1px_0_rgb(255_255_255/0.15)]',
        ].join(' '),
        destructive: [
          'bg-gradient-to-b from-danger-500 to-danger-700 text-white',
          'shadow-[0_1px_2px_rgb(220_38_38/0.3),inset_0_1px_0_rgb(255_255_255/0.15)]',
          'hover:from-danger-400 hover:to-danger-600 hover:shadow-[0_4px_12px_rgb(220_38_38/0.3)]',
        ].join(' '),
        outline: [
          'border border-border-strong bg-surface text-text-primary',
          'shadow-sm',
          'hover:bg-primary-50 hover:border-primary-300 hover:text-primary-700',
        ].join(' '),
        secondary: [
          'bg-surface-overlay text-text-primary border border-border',
          'hover:bg-surface-inset hover:border-border-strong',
        ].join(' '),
        ghost: [
          'text-text-secondary',
          'hover:bg-surface-overlay hover:text-text-primary',
        ].join(' '),
        link: 'text-primary-600 underline-offset-4 hover:underline hover:text-primary-500',
        accent: [
          'bg-gradient-to-b from-accent-500 to-accent-700 text-white',
          'shadow-[0_1px_2px_rgb(5_150_105/0.3),inset_0_1px_0_rgb(255_255_255/0.15)]',
          'hover:from-accent-400 hover:to-accent-600 hover:shadow-[0_4px_12px_rgb(5_150_105/0.3)]',
        ].join(' '),
      },
      size: {
        default: 'h-10 px-5 py-2 text-sm',
        sm: 'h-8 px-3.5 text-xs',
        lg: 'h-12 px-7 text-base',
        icon: 'h-10 w-10 text-sm',
        'icon-sm': 'h-8 w-8 text-xs',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            {children}
          </>
        ) : (
          children
        )}
      </Comp>
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
export type { ButtonProps };
