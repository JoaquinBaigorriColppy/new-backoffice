import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { companyApi } from '../../api/company';
import { discount_rate_customer, discount_rate_sales, promo_reasons } from '../../mocks/company/Data';

type Area = 'cs' | 'sales';

interface Props {
  companyId: number;
  area: Area;
  onClose: () => void;
}

interface FormData {
  is_temporal: boolean;
  discount_rate: number;
  promo_start_date: string;
  promo_end_date: string;
  // CS only
  extra_data: string;
  is_recovery_customer: boolean;
  recovery_date: string;
  is_retain_customer: boolean;
  retention_date: string;
  // Sales only
  promo_reason: string;
}

const inputClass = 'w-full px-3 py-2 rounded-lg border border-border-strong text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500';
const labelClass = 'block text-sm font-medium text-text-primary mb-1';

export default function PromoModal({ companyId, area, onClose }: Props) {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      is_temporal: true,
      is_recovery_customer: false,
      is_retain_customer: false,
    },
  });

  const isRecovery = watch('is_recovery_customer');
  const isRetain = watch('is_retain_customer');
  const rates = area === 'cs' ? discount_rate_customer : discount_rate_sales;
  const title = area === 'cs' ? 'Bonificaciones CS' : 'Bonificaciones Ventas';

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      if (area === 'cs') {
        await companyApi.bonusCS(companyId, {
          is_temporal: data.is_temporal,
          discount_rate: Number(data.discount_rate),
          promo_start_date: data.promo_start_date,
          promo_end_date: data.promo_end_date,
          extra_data: data.extra_data,
          promo_stakeholder: 'Customer Success',
          is_recovery_customer: data.is_recovery_customer,
          recovery_date: data.is_recovery_customer ? data.recovery_date || null : null,
          is_retain_customer: data.is_retain_customer,
          retention_date: data.is_retain_customer ? data.retention_date || null : null,
        });
      } else {
        await companyApi.bonusSales(companyId, {
          is_temporal: data.is_temporal,
          discount_rate: Number(data.discount_rate),
          promo_start_date: data.promo_start_date,
          promo_end_date: data.promo_end_date,
          promo_reason: data.promo_reason,
          promo_stakeholder: 'Ventas',
        });
      }
      toast.success('Bonificación registrada correctamente.');
      onClose();
    } catch {
      toast.error('No se pudo registrar la bonificación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-surface rounded-xl shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">{title}</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-secondary">✕</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Temporal */}
          <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
            <input type="checkbox" {...register('is_temporal')} className="rounded border-border-strong" />
            Es temporal
          </label>

          {/* Descuento */}
          <div>
            <label className={labelClass}>Porcentaje de descuento *</label>
            <select
              className={`${inputClass} ${errors.discount_rate ? 'border-danger-400' : ''}`}
              {...register('discount_rate', { required: true })}
            >
              <option value="">— Seleccionar —</option>
              {rates.map((r) => (
                <option key={r} value={r}>{r}%</option>
              ))}
            </select>
          </div>

          {/* Fecha inicio */}
          <div>
            <label className={labelClass}>Fecha inicio (mes) *</label>
            <input
              type="month"
              min="2018-01"
              className={`${inputClass} ${errors.promo_start_date ? 'border-danger-400' : ''}`}
              {...register('promo_start_date', { required: true })}
            />
          </div>

          {/* Fecha fin */}
          <div>
            <label className={labelClass}>Fecha fin (mes) *</label>
            <input
              type="month"
              min="2018-01"
              className={`${inputClass} ${errors.promo_end_date ? 'border-danger-400' : ''}`}
              {...register('promo_end_date', { required: true })}
            />
          </div>

          {/* CS-specific fields */}
          {area === 'cs' && (
            <>
              <div>
                <label className={labelClass}>Información adicional</label>
                <textarea rows={2} className={inputClass} {...register('extra_data')} />
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                  <input type="checkbox" {...register('is_recovery_customer')} className="rounded border-border-strong" />
                  Cliente en recuperación
                </label>
                {isRecovery && (
                  <div className="ml-6">
                    <label className={labelClass}>Fecha de recuperación</label>
                    <input type="month" className={inputClass} {...register('recovery_date')} />
                  </div>
                )}

                <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                  <input type="checkbox" {...register('is_retain_customer')} className="rounded border-border-strong" />
                  Cliente retenido
                </label>
                {isRetain && (
                  <div className="ml-6">
                    <label className={labelClass}>Fecha de retención</label>
                    <input type="month" className={inputClass} {...register('retention_date')} />
                  </div>
                )}
              </div>
            </>
          )}

          {/* Sales-specific fields */}
          {area === 'sales' && (
            <div>
              <label className={labelClass}>Motivo de bonificación</label>
              <select className={inputClass} {...register('promo_reason')}>
                <option value="">— Seleccionar —</option>
                {promo_reasons.map((r) => (
                  <option key={r.id} value={r.value}>{r.value}</option>
                ))}
              </select>
            </div>
          )}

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
              className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:bg-primary-400"
            >
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
