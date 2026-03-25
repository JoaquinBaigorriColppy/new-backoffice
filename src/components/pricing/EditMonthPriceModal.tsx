import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { pricingApi } from '../../api/pricing';

interface Props {
  idPlan: number;
  nombrePlan: string;
  precioPlan: number;
  newStrategy: number;
  onClose: () => void;
  onSaved: () => void;
}

export default function EditMonthPriceModal({ idPlan, nombrePlan, precioPlan, newStrategy, onClose, onSaved }: Props) {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit } = useForm({
    defaultValues: { precio: precioPlan },
  });

  const onSubmit = async (data: { precio: number }) => {
    setLoading(true);
    try {
      await pricingApi.editPlanPrice(idPlan, Number(data.precio));
      toast.success('Cambio de precio exitoso.');
      onSaved();
      onClose();
    } catch {
      toast.error('Error al cambiar el precio del plan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-800">
            Editar precio mensual — {nombrePlan}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-4 space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="font-medium">N° Estrategia:</span>
            <span className="text-lg font-bold text-purple-700">{newStrategy}</span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio mensual</label>
            <input
              type="number"
              step="0.01"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              {...register('precio', { required: true })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-blue-300"
            >
              {loading ? 'Guardando...' : 'Aceptar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
