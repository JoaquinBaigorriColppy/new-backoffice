import { Badge, type BadgeProps } from './badge';

type StatusType = 'active' | 'inactive' | 'blocked' | 'pending' | 'warning' | 'info';

interface StatusBadgeProps extends Omit<BadgeProps, 'variant' | 'dot'> {
  status: StatusType | string;
  label?: string;
}

const statusConfig: Record<string, { variant: BadgeProps['variant']; label: string }> = {
  // Spanish labels
  'Activa': { variant: 'success', label: 'Activa' },
  'Activo': { variant: 'success', label: 'Activo' },
  'Inactiva': { variant: 'destructive', label: 'Inactiva' },
  'Inactivo': { variant: 'destructive', label: 'Inactivo' },
  'Bloqueada': { variant: 'warning', label: 'Bloqueada' },
  'Bloqueado': { variant: 'warning', label: 'Bloqueado' },
  'Pendiente': { variant: 'warning', label: 'Pendiente' },
  'Desactivado Admin': { variant: 'destructive', label: 'Desactivado Admin' },
  'Desactivado Usuario': { variant: 'warning', label: 'Desactivado Usuario' },
  // English aliases
  'active': { variant: 'success', label: 'Activo' },
  'inactive': { variant: 'destructive', label: 'Inactivo' },
  'blocked': { variant: 'warning', label: 'Bloqueado' },
  'pending': { variant: 'warning', label: 'Pendiente' },
  'warning': { variant: 'warning', label: 'Advertencia' },
  'info': { variant: 'info', label: 'Info' },
};

export function StatusBadge({ status, label, ...props }: StatusBadgeProps) {
  const config = statusConfig[status] ?? { variant: 'secondary' as const, label: status };

  return (
    <Badge variant={config.variant} dot {...props}>
      {label ?? config.label}
    </Badge>
  );
}
