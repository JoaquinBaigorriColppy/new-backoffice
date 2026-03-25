import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { pricingApi, type PricingSegment } from '../../api/pricing';

type Mode = 'Creacion' | 'Edicion';

interface Props {
  mode: Mode;
  newStrategy: number;
  onClose: () => void;
  onSaved: () => void;
}

interface Segment {
  id?: number;
  fecha_desde: string;
  fecha_hasta: string;
  fecha_aplicacion: string;
}

const inputClass = 'w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-blue-500';
const labelClass = 'block text-xs font-medium text-gray-600 mb-1';

export default function CreatePricingModal({ mode, newStrategy, onClose, onSaved }: Props) {
  const [loading, setLoading] = useState(false);
  const [segments, setSegments] = useState<Segment[]>([]);
  const [newSeg, setNewSeg] = useState<Omit<Segment, 'id'>>({ fecha_desde: '', fecha_hasta: '', fecha_aplicacion: '' });

  const { register, handleSubmit, formState: { errors } } = useForm<{
    porcentaje_aumento: number;
    vigencia_desde: string;
  }>();

  // Load existing segments for edit mode
  useEffect(() => {
    if (mode === 'Edicion') {
      pricingApi.getSegments(newStrategy)
        .then(({ data }) => setSegments(data as PricingSegment[]))
        .catch(() => setSegments([]));
    }
  }, [mode, newStrategy]);

  const addSegment = () => {
    if (!newSeg.fecha_desde || !newSeg.fecha_hasta || !newSeg.fecha_aplicacion) {
      toast.warning('Completá todas las fechas del segmento.');
      return;
    }
    setSegments((prev) => [...prev, { ...newSeg }]);
    setNewSeg({ fecha_desde: '', fecha_hasta: '', fecha_aplicacion: '' });
  };

  const removeSegment = (index: number) => {
    setSegments((prev) => prev.filter((_, i) => i !== index));
  };

  const updateSegment = (index: number, field: keyof Segment, value: string) => {
    setSegments((prev) => prev.map((s, i) => i === index ? { ...s, [field]: value } : s));
  };

  const onSubmit = async (data: { porcentaje_aumento: number; vigencia_desde: string }) => {
    setLoading(true);
    try {
      if (mode === 'Creacion') {
        await pricingApi.createStrategy({
          porcentaje_aumento: Number(data.porcentaje_aumento),
          vigencia_desde: data.vigencia_desde,
          segmentos: segments,
        });
        toast.success('Estrategia creada exitosamente.');
      } else {
        await pricingApi.editStrategy(newStrategy, {
          porcentaje_aumento: Number(data.porcentaje_aumento),
          vigencia_desde: data.vigencia_desde,
          segments,
        });
        toast.success('Estrategia modificada exitosamente.');
      }
      onSaved();
      onClose();
    } catch {
      toast.error(mode === 'Creacion' ? 'Error al crear la estrategia.' : 'Error al modificar estrategia.');
    } finally {
      setLoading(false);
    }
  };

  const title = mode === 'Creacion' ? 'Nueva Estrategia de Pricing' : 'Edición de Estrategia de Pricing';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-purple-700">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Strategy number */}
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 font-medium">N° de Estrategia:</span>
            <span className="text-xl font-bold text-purple-700">{newStrategy}</span>
          </div>

          {/* % aumento */}
          <div className="max-w-xs">
            <label className={labelClass}>% de Aumento *</label>
            <input
              type="number"
              min={1}
              max={100}
              placeholder="%"
              className={`${inputClass} ${errors.porcentaje_aumento ? 'border-red-400' : ''}`}
              {...register('porcentaje_aumento', { required: true, min: 1, max: 100 })}
            />
          </div>

          {/* Vigencia desde */}
          <div className="max-w-xs">
            <label className={labelClass}>Fecha de alta de nueva estrategia *</label>
            <input
              type="date"
              className={`${inputClass} ${errors.vigencia_desde ? 'border-red-400' : ''}`}
              {...register('vigencia_desde', { required: true })}
            />
          </div>

          {/* Segmentos */}
          <div>
            <p className="text-base font-semibold text-purple-700 mb-2">Segmentos</p>
            <hr className="mb-3" />

            {/* Add segment row */}
            <div className="grid grid-cols-3 gap-3 items-end mb-3">
              <div>
                <label className={labelClass}>Fecha primer pago</label>
                <input
                  type="date"
                  className={inputClass}
                  value={newSeg.fecha_desde}
                  onChange={(e) => setNewSeg((s) => ({ ...s, fecha_desde: e.target.value }))}
                />
              </div>
              <div>
                <label className={labelClass}>Fecha hasta</label>
                <input
                  type="date"
                  className={inputClass}
                  value={newSeg.fecha_hasta}
                  onChange={(e) => setNewSeg((s) => ({ ...s, fecha_hasta: e.target.value }))}
                />
              </div>
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <label className={labelClass}>Fecha aplicación</label>
                  <input
                    type="date"
                    className={inputClass}
                    value={newSeg.fecha_aplicacion}
                    onChange={(e) => setNewSeg((s) => ({ ...s, fecha_aplicacion: e.target.value }))}
                  />
                </div>
                <button
                  type="button"
                  onClick={addSegment}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-bold"
                >
                  +
                </button>
              </div>
            </div>

            {/* Segments table */}
            {segments.length > 0 && (
              <>
                <hr className="mb-2" />
                <table className="w-full text-sm mb-3">
                  <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                    <tr>
                      <th className="px-2 py-2 text-left">N°</th>
                      <th className="px-2 py-2 text-left">Fecha desde</th>
                      <th className="px-2 py-2 text-left">Fecha hasta</th>
                      <th className="px-2 py-2 text-left">Fecha aplicación</th>
                      <th className="px-2 py-2 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {segments.map((seg, i) => (
                      <tr key={i}>
                        <td className="px-2 py-2 text-gray-500">{i + 1}</td>
                        {mode === 'Creacion' ? (
                          <>
                            <td className="px-2 py-2">{seg.fecha_desde}</td>
                            <td className="px-2 py-2">{seg.fecha_hasta}</td>
                            <td className="px-2 py-2">{seg.fecha_aplicacion}</td>
                          </>
                        ) : (
                          <>
                            <td className="px-2 py-1">
                              <input type="date" className={inputClass} value={seg.fecha_desde}
                                onChange={(e) => updateSegment(i, 'fecha_desde', e.target.value)} />
                            </td>
                            <td className="px-2 py-1">
                              <input type="date" className={inputClass} value={seg.fecha_hasta}
                                onChange={(e) => updateSegment(i, 'fecha_hasta', e.target.value)} />
                            </td>
                            <td className="px-2 py-1">
                              <input type="date" className={inputClass} value={seg.fecha_aplicacion}
                                onChange={(e) => updateSegment(i, 'fecha_aplicacion', e.target.value)} />
                            </td>
                          </>
                        )}
                        <td className="px-2 py-2">
                          {mode === 'Creacion' && (
                            <button
                              type="button"
                              onClick={() => removeSegment(i)}
                              className="p-1 text-red-400 hover:text-red-600"
                            >
                              ✕
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>

          <hr />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 text-sm text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:bg-purple-300 font-semibold"
            >
              {loading ? 'Guardando...' : mode === 'Creacion' ? 'Crear estrategia' : 'Guardar estrategia'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
