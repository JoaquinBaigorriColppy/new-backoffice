import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { pricingApi, type PricingPlan } from '../api/pricing';
import CreatePricingModal from '../components/pricing/CreatePricingModal';
import DropdownMenu from '../components/ui/DropdownMenu';
import { FullPageLoading } from '../components/ui/loading';

export default function PricingPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [planes, setPlanes] = useState<PricingPlan[]>([]);
  const [beforeStrategy, setBeforeStrategy] = useState(0);
  const [strategyCurrency, setStrategyCurrency] = useState(0);
  const [newStrategy, setNewStrategy] = useState(0);
  const [activeStrategy, setActiveStrategy] = useState<number | null>(null);
  const [modal, setModal] = useState<'Creacion' | null>(null);

  const getPlanes = useCallback(async (estrategia: number) => {
    if (!estrategia) return;
    setLoading(true);
    setActiveStrategy(estrategia);
    try {
      const { data } = await pricingApi.listPlanes(estrategia);
      setPlanes(Array.isArray(data) ? data : (data.response?.planes ?? []));
    } catch {
      toast.error('Error al cargar los planes.');
      setPlanes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await pricingApi.vigente();
        const strat = data.estrategia;
        if (strat) {
          const curr = strat.estrategia;
          setStrategyCurrency(curr);
          setBeforeStrategy(curr - 1);
          setNewStrategy(curr + 1);
          getPlanes(curr);
        }
      } catch {
        toast.error('Error al obtener estrategia vigente.');
      }
    })();
  }, [getPlanes]);

  return (
    <div className="container mx-auto px-4 mt-6">
      <h3 className="text-xl font-semibold text-text-primary font-heading tracking-tight mb-4">Pricing</h3>

      <div className="bg-surface rounded-xl shadow-sm border border-border p-4">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4">
          {/* Strategy buttons */}
          <div className="flex gap-2">
            {beforeStrategy > 0 && (
              <button
                onClick={() => getPlanes(beforeStrategy)}
                className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                  activeStrategy === beforeStrategy
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : 'border-border-strong text-text-secondary hover:border-primary-400'
                }`}
              >
                Estrategia {beforeStrategy}
              </button>
            )}
            {strategyCurrency > 0 && (
              <button
                onClick={() => getPlanes(strategyCurrency)}
                className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                  activeStrategy === strategyCurrency
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : 'border-border-strong text-text-secondary hover:border-primary-400'
                }`}
              >
                Estrategia {strategyCurrency}
              </button>
            )}
          </div>

          {/* Ejecutar dropdown */}
          <DropdownMenu
            items={[
              { label: 'Crear estrategia', onClick: () => setModal('Creacion') },
              { label: 'Editar estrategia', onClick: () => navigate('/pricing/revision') },
            ]}
          />
        </div>

        <hr className="mb-4" />

        {/* Plans table */}
        {loading ? (
          <FullPageLoading />
        ) : planes.length === 0 ? (
          <p className="text-center text-text-muted py-10 text-sm">No hay planes para esta estrategia.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface-raised text-text-secondary uppercase text-xs">
                <tr>
                  <th className="px-3 py-3">N° Estrategia</th>
                  <th className="px-3 py-3">N° Plan</th>
                  <th className="px-3 py-3">Nombre Plan</th>
                  <th className="px-3 py-3 text-right">Precio Mensual</th>
                  <th className="px-3 py-3 text-right">Mensual s/IVA</th>
                  <th className="px-3 py-3 text-right">Precio Anual</th>
                  <th className="px-3 py-3 text-right">Anual s/IVA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {planes.map((plan) => (
                  <tr key={plan.idPlan} className="hover:bg-surface-raised">
                    <td className="px-3 py-3 text-text-secondary">{plan.estrategiaPricing}</td>
                    <td className="px-3 py-3 text-text-secondary">{plan.idPlan}</td>
                    <td className="px-3 py-3 font-medium">{plan.nombre}</td>
                    <td className="px-3 py-3 text-right">${plan.precio}</td>
                    <td className="px-3 py-3 text-right">${plan.precio_siniva}</td>
                    <td className="px-3 py-3 text-right">${plan.precio_anual}</td>
                    <td className="px-3 py-3 text-right">${plan.precio_anual_siniva}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal === 'Creacion' && (
        <CreatePricingModal
          mode="Creacion"
          newStrategy={newStrategy}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            if (activeStrategy) getPlanes(activeStrategy);
          }}
        />
      )}
    </div>
  );
}
