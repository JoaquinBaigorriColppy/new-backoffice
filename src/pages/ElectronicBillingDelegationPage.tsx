import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { consultationsApi, type Delegation, type DelegationDetail } from '../api/consultations';
import { FullPageLoading } from '../components/ui/loading';

const YES_NO: Record<string, string> = { true: 'Sí', false: 'No' };
const CREDENTIALS: Record<string, string> = { true: 'Correctas', false: 'Incorrectas' };
const BOOL_COLOR: Record<string, string> = { true: 'text-accent-600', false: 'text-danger-500' };

const COLUMNS = [
  { label: 'ID Empresa' },
  { label: 'CUIT' },
  { label: 'Nº de PV' },
  { label: 'Servicio delegado', tooltip: '¿Se delegó el servicio de facturación electrónica?' },
  { label: 'PV en AFIP',        tooltip: '¿Se creó el nuevo punto de venta en el AFIP del cliente?' },
  { label: 'Delegación aceptada', tooltip: '¿Se aceptó la delegación por parte de Colppy?' },
  { label: 'Relación generada',  tooltip: '¿Se generó la nueva relación por parte de Colppy?' },
  { label: 'Credenciales',       tooltip: '¿Se generó la nueva relación por parte de Colppy?' },
  { label: 'Acciones' },
];

// ─── Detail Modal ─────────────────────────────────────────────────────────────
function DetailModal({ idEmpresa, onClose }: { idEmpresa: number; onClose: () => void }) {
  const [detail, setDetail] = useState<DelegationDetail | null>(null);

  useEffect(() => {
    consultationsApi.delegationDetail(idEmpresa)
      .then(({ data }) => setDetail(data.electronicBillingDelegation.data[0] ?? null))
      .catch(() => toast.error('Error al obtener detalles.'));
  }, [idEmpresa]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-surface rounded-xl shadow-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">Información adicional</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-secondary">✕</button>
        </div>

        {!detail ? (
          <FullPageLoading />
        ) : (
          <div className="space-y-3 text-sm text-text-primary">
            <div><span className="font-semibold">CUIT representante legal: </span>{detail.cuit}</div>
            <div><span className="font-semibold">Clave fiscal: </span>{detail.clave_fiscal}</div>
            <div><span className="font-semibold">Nº de reintentos: </span>{detail.n_de_reintentos}</div>
            <div><span className="font-semibold">Fecha y hora: </span>{detail.fecha_hora}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ElectronicBillingDelegationPage() {
  const navigate = useNavigate();
  const [delegations, setDelegations] = useState<Delegation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const load = useCallback((search = '') => {
    setLoading(true);
    consultationsApi.delegationList(search)
      .then(({ data }) => setDelegations(data.response.data))
      .catch(() => { toast.error('Error al buscar las delegaciones'); setDelegations([]); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSearch = () => load(searchRef.current?.value.trim() ?? '');

  const boolCell = (val: boolean) => (
    <span className={BOOL_COLOR[String(val)]}>
      {YES_NO[String(val)]}
    </span>
  );

  return (
    <div className="container mx-auto px-4 mt-6">
      <h3 className="text-xl font-semibold text-text-primary font-heading tracking-tight mb-4">
        Delegación de factura electrónica
      </h3>

      <div className="bg-surface rounded-xl shadow-sm border border-border p-4">
        {/* Toolbar */}
        <div className="flex gap-2 mb-4">
          <input
            ref={searchRef}
            type="text"
            placeholder="Buscar"
            onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
            className="w-64 px-3 py-2 rounded-lg border border-border-strong text-sm outline-none
              focus:ring-2 focus:ring-primary-500"
          />
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Buscar
          </button>
          <button
            onClick={() => navigate('/consultations')}
            className="px-4 py-2 border border-border-strong text-text-secondary text-sm rounded-lg hover:bg-surface-raised"
          >
            Volver
          </button>
        </div>

        {loading ? (
          <FullPageLoading />
        ) : delegations.length === 0 ? (
          <p className="text-center text-text-muted py-10 text-sm">No hay delegaciones.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface-raised text-text-secondary uppercase text-xs">
                <tr>
                  {COLUMNS.map((col) => (
                    <th key={col.label} className="px-3 py-3" title={col.tooltip}>
                      {col.label}
                      {col.tooltip && <span className="ml-1 text-text-muted cursor-help" title={col.tooltip}>ℹ</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {delegations.map((d) => (
                  <tr key={d.id_empresa} className="hover:bg-surface-raised">
                    <td className="px-3 py-3 text-text-secondary">{d.id_empresa}</td>
                    <td className="px-3 py-3">{d.cuit}</td>
                    <td className="px-3 py-3">{d.pv}</td>
                    <td className="px-3 py-3">{boolCell(d.servicio_delegado)}</td>
                    <td className="px-3 py-3">{boolCell(d.pv_afip)}</td>
                    <td className="px-3 py-3">{boolCell(d.delegacion_aceptada)}</td>
                    <td className="px-3 py-3">{boolCell(d.relacion_generada)}</td>
                    <td className="px-3 py-3">
                      <span className={BOOL_COLOR[String(d.credenciales)]}>
                        {CREDENTIALS[String(d.credenciales)]}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => setSelectedId(d.id_empresa)}
                        title="Ver detalles"
                        className="p-1.5 rounded text-text-secondary hover:bg-primary-50 hover:text-primary-600"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedId !== null && (
        <DetailModal idEmpresa={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}
