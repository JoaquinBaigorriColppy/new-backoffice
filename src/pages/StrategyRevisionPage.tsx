import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { pricingApi, type PricingPlan } from '../api/pricing';
import CreatePricingModal from '../components/pricing/CreatePricingModal';
import EditMonthPriceModal from '../components/pricing/EditMonthPriceModal';
import { FullPageLoading } from '../components/ui/loading';

export default function StrategyRevisionPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [planes, setPlanes] = useState<PricingPlan[]>([]);
  const [newStrategy, setNewStrategy] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editPlan, setEditPlan] = useState<PricingPlan | null>(null);

  const getPlanes = useCallback(async (estrategia: number) => {
    if (!estrategia) return;
    setLoading(true);
    try {
      const { data } = await pricingApi.listPlanes(estrategia);
      setPlanes(data.response?.planes ?? []);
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
          const nextStrategy = strat.estrategia + 1;
          setNewStrategy(nextStrategy);
          getPlanes(nextStrategy);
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
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-base font-semibold text-primary-700">
            Edición estrategia {newStrategy}
          </h4>
          <div className="flex gap-2">
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700"
            >
              Editar estrategia
            </button>
            <button
              onClick={() => navigate('/pricing')}
              className="px-4 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised"
            >
              Volver
            </button>
          </div>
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
                  <th className="px-3 py-3">ID Plan</th>
                  <th className="px-3 py-3">Nombre Plan</th>
                  <th className="px-3 py-3 text-right">Precio Mensual</th>
                  <th className="px-3 py-3 text-right">Mensual s/IVA</th>
                  <th className="px-3 py-3 text-right">Precio Anual</th>
                  <th className="px-3 py-3 text-right">Anual s/IVA</th>
                  <th className="px-3 py-3 w-16">Acciones</th>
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
                    <td className="px-3 py-3">
                      {plan.precio > 0 && (
                        <button
                          onClick={() => setEditPlan(plan)}
                          title="Editar precio"
                          className="p-1.5 rounded text-text-secondary hover:bg-primary-50 hover:text-primary-600"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreatePricingModal
          mode="Edicion"
          newStrategy={newStrategy}
          onClose={() => setShowCreateModal(false)}
          onSaved={() => {
            setShowCreateModal(false);
            getPlanes(newStrategy);
          }}
        />
      )}

      {editPlan && (
        <EditMonthPriceModal
          idPlan={editPlan.idPlan}
          nombrePlan={editPlan.nombre}
          precioPlan={editPlan.precio}
          newStrategy={newStrategy}
          onClose={() => setEditPlan(null)}
          onSaved={() => getPlanes(newStrategy)}
        />
      )}
    </div>
  );
}
