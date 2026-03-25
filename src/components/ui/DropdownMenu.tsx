import {
  DropdownMenu as Root,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from './dropdown-menu';
import { Button } from './button';

interface DropdownItem {
  label: string;
  disabled?: boolean;
  onClick: () => void;
}

interface Props {
  label?: string;
  items: DropdownItem[];
  variant?: 'green' | 'blue';
}

export default function DropdownMenu({ label = 'Ejecutar', items, variant = 'green' }: Props) {
  return (
    <Root>
      <DropdownMenuTrigger asChild>
        <Button variant={variant === 'green' ? 'accent' : 'default'} className="gap-1">
          {label}
          <svg className="w-4 h-4 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {items.map((item) => (
          <DropdownMenuItem
            key={item.label}
            disabled={item.disabled}
            onClick={() => {
              if (!item.disabled) item.onClick();
            }}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </Root>
  );
}
