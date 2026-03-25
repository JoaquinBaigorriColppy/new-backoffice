import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { companyApi } from '../../api/company';
import { promo_reasons } from '../../mocks/company/Data';

interface Props {
  companyId: number;
  onClose: () => void;
}

interface FormData {
  discount_rate: number;
  promo_end_date: string;
  promo_reason: string;
}

const inputClass = 'w-full px-3 py-2 rounded-lg border border-border-strong text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500';
const labelClass = 'block text-sm font-medium text-text-primary mb-1';

export default function PromoCompanyModal({ companyId, onClose }: Props) {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await companyApi.bonusCompany(companyId, {
        discount_rate: Number(data.discount_rate),
        promo_end_date: data.promo_end_date,
        promo_reason: data.promo_reason,
      });
      toast.success('Bonificación de empresa registrada correctamente.');
      onClose();
    } catch {
      toast.error('No se pudo registrar la bonificación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-surface rounded-xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">Bonificaciones Tabla Empresa</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-secondary">✕</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-4 space-y-4">
          <div>
            <label className={labelClass}>Porcentaje de descuento *</label>
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              className={`${inputClass} ${errors.discount_rate ? 'border-danger-400' : ''}`}
              {...register('discount_rate', { required: true, min: 0, max: 100 })}
            />
          </div>

          <div>
            <label className={labelClass}>Fecha fin</label>
            <input
              type="month"
              min="2018-01"
              className={inputClass}
              {...register('promo_end_date')}
            />
          </div>

          <div>
            <label className={labelClass}>Motivo</label>
            <select className={inputClass} {...register('promo_reason')}>
              <option value="">— Seleccionar —</option>
              {promo_reasons.map((r) => (
                <option key={r.id} value={r.value}>{r.value}</option>
              ))}
            </select>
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
