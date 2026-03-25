import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'react-toastify';
import { companyApi } from '../../api/company';
import { reasons, areas, systems } from '../../mocks/company/Data';

interface Props {
  companyId: number;
  onClose: () => void;
}

interface FormData {
  deactivation_reason: string;
  action_plan: string;
  buy_other_system: boolean;
  system_name: string;
  early_deactivation: boolean;
  declined_first_payment: boolean;
  immediate_deactivation: boolean;
}

const inputClass = 'w-full px-3 py-2 rounded-lg border border-border-strong text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500';
const labelClass = 'block text-sm font-medium text-text-primary mb-1';

export default function DeactivateModal({ companyId, onClose }: Props) {
  const [selectedAreas, setSelectedAreas] = useState<string[]>(['Customer Success']);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, control, formState: { errors } } = useForm<FormData>({
    defaultValues: { buy_other_system: false, early_deactivation: false, declined_first_payment: false, immediate_deactivation: false },
  });

  const buyOtherSystem = watch('buy_other_system');

  const toggleArea = (area: string) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const onSubmit = async (data: FormData) => {
    if (!data.deactivation_reason) {
      toast.warning('Seleccioná un motivo de baja.');
      return;
    }
    setLoading(true);
    try {
      await companyApi.deactivate(companyId, {
        ...data,
        involved_areas: selectedAreas,
      });
      toast.success('Empresa desactivada correctamente.');
      onClose();
    } catch {
      toast.error('No se pudo desactivar la empresa.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg bg-surface rounded-xl shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">Desactivar empresa</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-secondary">✕</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Motivo de baja */}
          <div>
            <label className={labelClass}>Motivo de baja *</label>
            <select
              className={`${inputClass} ${errors.deactivation_reason ? 'border-danger-400' : ''}`}
              {...register('deactivation_reason', { required: true })}
            >
              <option value="">— Seleccionar —</option>
              {reasons.map((r) => (
                <option key={r.id} value={r.value}>{r.value}</option>
              ))}
            </select>
          </div>

          {/* Plan de acción */}
          <div>
            <label className={labelClass}>Plan de acción</label>
            <textarea
              rows={3}
              className={inputClass}
              {...register('action_plan')}
            />
          </div>

          {/* Áreas involucradas */}
          <div>
            <label className={labelClass}>Áreas involucradas</label>
            <div className="flex flex-wrap gap-2">
              {areas.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleArea(a.value)}
                  className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                    selectedAreas.includes(a.value)
                      ? 'bg-primary-600 border-primary-600 text-white'
                      : 'border-border-strong text-text-secondary hover:border-primary-400'
                  }`}
                >
                  {a.value}
                </button>
              ))}
            </div>
          </div>

          {/* ¿Compró otro sistema? */}
          <div>
            <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
              <Controller
                name="buy_other_system"
                control={control}
                render={({ field }) => (
                  <input type="checkbox" checked={field.value} onChange={field.onChange} className="rounded border-border-strong" />
                )}
              />
              ¿Compró otro sistema?
            </label>
          </div>

          {buyOtherSystem && (
            <div>
              <label className={labelClass}>Sistema alternativo</label>
              <select className={inputClass} {...register('system_name')}>
                <option value="">— Seleccionar —</option>
                {systems.map((s) => (
                  <option key={s.id} value={s.value}>{s.value}</option>
                ))}
              </select>
            </div>
          )}

          {/* Checkboxes */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
              <input type="checkbox" {...register('early_deactivation')} className="rounded border-border-strong" />
              Baja anticipada
            </label>
            <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
              <input type="checkbox" {...register('declined_first_payment')} className="rounded border-border-strong" />
              Rechazó primer pago
            </label>
            <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
              <input type="checkbox" {...register('immediate_deactivation')} className="rounded border-border-strong" />
              Baja inmediata
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm text-white bg-danger-600 rounded-lg hover:bg-danger-700 disabled:bg-danger-400"
            >
              {loading ? 'Desactivando...' : 'Desactivar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
