import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { companyApi, type CompanyDetails, type CompanyPlan, type CompanyMrrCalculo } from '../../api/company';

interface Props {
  companyId: number;
  onClose: () => void;
}

type Tab = 'info' | 'estado' | 'plan' | 'mrr' | 'pagos' | 'bonificaciones' | 'config';

const TABS: { id: Tab; label: string }[] = [
  { id: 'info', label: 'Info' },
  { id: 'estado', label: 'Estado' },
  { id: 'plan', label: 'Plan' },
  { id: 'mrr', label: 'MRR' },
  { id: 'pagos', label: 'Pagos' },
  { id: 'bonificaciones', label: 'Bonificaciones' },
  { id: 'config', label: 'Config' },
];

const inputClass = 'w-full px-3 py-2 rounded-lg border border-border-strong text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500';
const labelClass = 'block text-xs font-medium text-text-secondary mb-0.5';
const fieldClass = 'text-sm text-text-primary';

function Spinner() {
  return (
    <div className="flex justify-center py-12">
      <svg className="animate-spin h-6 w-6 text-primary-600" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
      </svg>
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className={labelClass}>{label}</p>
      <p className={fieldClass}>{value ?? '—'}</p>
    </div>
  );
}

// ─── Info Tab ────────────────────────────────────────────────────────────────
function InfoTab({ details }: { details: CompanyDetails }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Field label="ID Empresa" value={details.idEmpresa} />
      <Field label="Nombre" value={details.nombre} />
      <Field label="Razón social" value={details.razonSocial} />
      <Field label="Estado" value={details.activaLabel} />
      <Field label="Fecha de alta" value={details.fechaAlta} />
      <Field label="Fecha de vencimiento" value={details.fechaVencimiento} />
      <Field label="ID Administradora" value={details.idAdministradora} />
      <Field label="Descuento" value={details.descuento ? `${details.descuento}%` : '—'} />
      {details.billing && (
        <>
          <div className="col-span-2 border-t border-border pt-3">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">Facturación</p>
          </div>
          {Object.entries(details.billing).map(([k, v]) => (
            <Field key={k} label={k} value={String(v ?? '')} />
          ))}
        </>
      )}
    </div>
  );
}

// ─── Estado Tab ───────────────────────────────────────────────────────────────
function EstadoTab({ details, onSaved }: { details: CompanyDetails; onSaved: () => void }) {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit } = useForm({
    defaultValues: {
      activa: details.activa,
      tipoPago: details.tipoPago,
      fechaVencimiento: details.fechaVencimiento,
    },
  });

  const onSubmit = async (data: { activa: number; tipoPago: number; fechaVencimiento: string }) => {
    setLoading(true);
    try {
      await companyApi.update(details.idEmpresa, {
        activa: Number(data.activa),
        tipoPago: Number(data.tipoPago),
        fechaVencimiento: data.fechaVencimiento,
      });
      toast.success('Estado actualizado.');
      onSaved();
    } catch {
      toast.error('No se pudo actualizar el estado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className={labelClass}>Estado</label>
        <select className={inputClass} {...register('activa')}>
          <option value={0}>Activa</option>
          <option value={1}>Inactiva</option>
          <option value={2}>Bloqueada</option>
        </select>
      </div>
      <div>
        <label className={labelClass}>Tipo de pago</label>
        <select className={inputClass} {...register('tipoPago')}>
          <option value={1}>Mensual</option>
          <option value={2}>Mensual</option>
          <option value={3}>Anual</option>
          <option value={4}>Anual</option>
        </select>
      </div>
      <div>
        <label className={labelClass}>Fecha de vencimiento</label>
        <input type="date" className={inputClass} {...register('fechaVencimiento')} />
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:bg-primary-400"
        >
          {loading ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}

// ─── Plan Tab ─────────────────────────────────────────────────────────────────
function PlanTab({ details, onSaved }: { details: CompanyDetails; onSaved: () => void }) {
  const [plans, setPlans] = useState<CompanyPlan[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    companyApi.getPlansForStrategy(details.estrategiaPricing)
      .then(({ data }) => setPlans(data))
      .catch(() => setPlans([]));
  }, [details.estrategiaPricing]);

  const { register, handleSubmit } = useForm({
    defaultValues: {
      idPlan: details.idPlan,
      cambioInstantaneo: false,
      fechaCambio: '',
    },
  });

  const onSubmit = async (data: { idPlan: number; cambioInstantaneo: boolean; fechaCambio: string }) => {
    setLoading(true);
    try {
      await companyApi.cambioPlan({
        idEmpresa: details.idEmpresa,
        idPlan: Number(data.idPlan),
        cambioInstantaneo: data.cambioInstantaneo,
        fechaCambio: data.fechaCambio || undefined,
      });
      toast.success('Plan actualizado.');
      onSaved();
    } catch {
      toast.error('No se pudo cambiar el plan.');
    } finally {
      setLoading(false);
    }
  };

  const currentPlan = details.plan;

  return (
    <div className="space-y-4">
      {currentPlan && (
        <div className="p-3 bg-primary-50 rounded-lg text-sm space-y-1">
          <p className="font-medium text-primary-800">Plan actual: {currentPlan.nombre}</p>
          <p className="text-primary-600">Tipo: {currentPlan.tipo} · Precio: ${currentPlan.precio_siniva}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className={labelClass}>Nuevo plan</label>
          <select className={inputClass} {...register('idPlan')}>
            {plans.map((p) => (
              <option key={p.idPlan} value={p.idPlan}>{p.nombre} — ${p.precio_siniva}</option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
          <input type="checkbox" {...register('cambioInstantaneo')} className="rounded border-border-strong" />
          Cambio instantáneo
        </label>
        <div>
          <label className={labelClass}>Fecha de cambio</label>
          <input type="month" className={inputClass} {...register('fechaCambio')} />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:bg-primary-400"
          >
            {loading ? 'Guardando...' : 'Cambiar plan'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── MRR Tab ──────────────────────────────────────────────────────────────────
function MrrTab({ companyId }: { companyId: number }) {
  const [records, setRecords] = useState<CompanyMrrCalculo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<CompanyMrrCalculo | null>(null);

  const { register, handleSubmit, reset } = useForm<{ mrr: number; fecha: string }>();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await companyApi.getMrrCalculo(companyId);
      setRecords(data);
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => { load(); }, [load]);

  const onSubmit = async (data: { mrr: number; fecha: string }) => {
    setSaving(true);
    try {
      if (editing) {
        await companyApi.updateMrrCalculo(companyId, { mrr: Number(data.mrr), fecha: data.fecha });
        toast.success('MRR actualizado.');
      } else {
        await companyApi.createMrrCalculo(companyId, { mrr: Number(data.mrr), fecha: data.fecha });
        toast.success('MRR creado.');
      }
      reset();
      setEditing(null);
      load();
    } catch {
      toast.error('No se pudo guardar el MRR.');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (record: CompanyMrrCalculo) => {
    setEditing(record);
    reset({ mrr: record.mrr, fecha: record.fecha });
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-4">
      {records.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-raised text-xs text-text-secondary uppercase">
              <tr>
                <th className="px-3 py-2 text-left">Fecha</th>
                <th className="px-3 py-2 text-right">MRR</th>
                <th className="px-3 py-2 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-2">{r.fecha}</td>
                  <td className="px-3 py-2 text-right">${r.mrr}</td>
                  <td className="px-3 py-2">
                    <button
                      onClick={() => openEdit(r)}
                      className="text-primary-600 hover:underline text-xs"
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="border-t border-border pt-4">
        <p className="text-xs font-semibold text-text-secondary uppercase mb-3">
          {editing ? 'Editar registro' : 'Nuevo registro'}
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2 items-end">
          <div className="flex-1">
            <label className={labelClass}>Fecha</label>
            <input type="date" className={inputClass} {...register('fecha', { required: true })} />
          </div>
          <div className="flex-1">
            <label className={labelClass}>MRR</label>
            <input type="number" step="0.01" className={inputClass} {...register('mrr', { required: true })} />
          </div>
          <div className="flex gap-1">
            {editing && (
              <button
                type="button"
                onClick={() => { setEditing(null); reset(); }}
                className="px-3 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised"
              >
                ✕
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="px-3 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:bg-primary-400"
            >
              {saving ? '...' : editing ? 'Actualizar' : 'Agregar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Pagos Tab ────────────────────────────────────────────────────────────────
function PagosTab({ details, onSaved }: { details: CompanyDetails; onSaved: () => void }) {
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const { register, handleSubmit, reset } = useForm<{
    monto: number; fechaPago: string; tipoPago: string; notas: string;
  }>();

  const openEdit = (p: CompanyDetails['pago'][0]) => {
    setEditingId(p.idPago);
    reset({ monto: p.monto, fechaPago: p.fechaPago?.slice(0, 10), tipoPago: p.tipoPago ?? '', notas: p.notas ?? '' });
  };

  const onSubmit = async (data: { monto: number; fechaPago: string; tipoPago: string; notas: string }) => {
    setSaving(true);
    try {
      if (editingId) {
        await companyApi.updatePago(editingId, { monto: Number(data.monto), fechaPago: data.fechaPago, tipoPago: data.tipoPago, notas: data.notas });
        toast.success('Pago actualizado.');
      } else {
        await companyApi.createPago(details.idEmpresa, { monto: Number(data.monto), fechaPago: data.fechaPago, tipoPago: data.tipoPago, notas: data.notas });
        toast.success('Pago registrado.');
      }
      reset();
      setEditingId(null);
      onSaved();
    } catch {
      toast.error('No se pudo guardar el pago.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {details.pago.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-raised text-xs text-text-secondary uppercase">
              <tr>
                <th className="px-3 py-2 text-left">Fecha</th>
                <th className="px-3 py-2 text-right">Monto</th>
                <th className="px-3 py-2 text-left">Tipo</th>
                <th className="px-3 py-2 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {details.pago.map((p) => (
                <tr key={p.idPago}>
                  <td className="px-3 py-2">{p.fechaPago?.slice(0, 10)}</td>
                  <td className="px-3 py-2 text-right">${p.monto}</td>
                  <td className="px-3 py-2 text-text-secondary">{p.tipoPago ?? ''}</td>
                  <td className="px-3 py-2">
                    <button onClick={() => openEdit(p)} className="text-primary-600 hover:underline text-xs">
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="border-t border-border pt-4">
        <p className="text-xs font-semibold text-text-secondary uppercase mb-3">
          {editingId ? 'Editar pago' : 'Registrar pago'}
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Monto *</label>
              <input type="number" step="0.01" className={inputClass} {...register('monto', { required: true })} />
            </div>
            <div>
              <label className={labelClass}>Fecha *</label>
              <input type="date" className={inputClass} {...register('fechaPago', { required: true })} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Tipo de pago</label>
            <input type="text" className={inputClass} {...register('tipoPago')} />
          </div>
          <div>
            <label className={labelClass}>Notas</label>
            <textarea rows={2} className={inputClass} {...register('notas')} />
          </div>
          <div className="flex justify-end gap-2">
            {editingId && (
              <button
                type="button"
                onClick={() => { setEditingId(null); reset(); }}
                className="px-3 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:bg-primary-400"
            >
              {saving ? '...' : editingId ? 'Actualizar' : 'Registrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Bonificaciones Tab ───────────────────────────────────────────────────────
function BonificacionesTab({ details }: { details: CompanyDetails }) {
  if (!details.promo.length) {
    return <p className="text-sm text-text-muted text-center py-8">Sin bonificaciones registradas.</p>;
  }

  return (
    <div className="space-y-3">
      {details.promo.map((p) => (
        <div key={p.id} className="p-3 border border-border rounded-lg text-sm">
          <div className="flex justify-between items-start">
            <span className="font-medium text-text-primary">{p.discount_rate}% de descuento</span>
            <span className="text-xs text-text-muted">{p.promo_stakeholder}</span>
          </div>
          <p className="text-text-secondary text-xs mt-1">
            {p.promo_start_date?.slice(0, 7)} → {p.promo_end_date?.slice(0, 7)}
          </p>
          {(p.promo_reason || p.extra_data) && (
            <p className="text-text-secondary text-xs mt-1">{p.promo_reason || p.extra_data}</p>
          )}
          <div className="flex gap-2 mt-1 flex-wrap">
            {p.is_temporal === 1 && <span className="px-1.5 py-0.5 bg-surface-overlay text-text-secondary text-xs rounded">Temporal</span>}
            {p.is_recovery_customer === 1 && <span className="px-1.5 py-0.5 bg-orange-100 text-orange-600 text-xs rounded">Recuperación</span>}
            {p.is_retain_customer === 1 && <span className="px-1.5 py-0.5 bg-accent-100 text-accent-600 text-xs rounded">Retención</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Config Tab ───────────────────────────────────────────────────────────────
function ConfigTab({ details, onSaved }: { details: CompanyDetails; onSaved: () => void }) {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit } = useForm({
    defaultValues: {
      flag_diario: details.flag_diario,
      mailCompanyReporting: details.mailCompanyReporting,
      condicion_cta_cte: details.condicion_cta_cte,
      marcaBlanca: details.marcaBlanca,
      wsafip_delegation_status: details.wsafip_delegation_status,
    },
  });

  const onSubmit = async (data: typeof details extends infer T ? T : never) => {
    setLoading(true);
    try {
      await companyApi.update(details.idEmpresa, data as Parameters<typeof companyApi.update>[1]);
      toast.success('Configuración actualizada.');
      onSaved();
    } catch {
      toast.error('No se pudo actualizar la configuración.');
    } finally {
      setLoading(false);
    }
  };

  const flags: { name: keyof Pick<CompanyDetails, 'flag_diario' | 'mailCompanyReporting' | 'condicion_cta_cte' | 'marcaBlanca' | 'wsafip_delegation_status'>; label: string }[] = [
    { name: 'flag_diario', label: 'Flag diario' },
    { name: 'mailCompanyReporting', label: 'Mail company reporting' },
    { name: 'condicion_cta_cte', label: 'Condición cuenta corriente' },
    { name: 'marcaBlanca', label: 'Marca blanca' },
    { name: 'wsafip_delegation_status', label: 'WSAFIP delegación' },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      {flags.map((f) => (
        <label key={f.name} className="flex items-center gap-3 text-sm text-text-primary cursor-pointer">
          <input type="checkbox" {...register(f.name)} className="rounded border-border-strong w-4 h-4" />
          {f.label}
        </label>
      ))}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:bg-primary-400"
        >
          {loading ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}

// ─── Main Drawer ──────────────────────────────────────────────────────────────
export default function CompanyDetailsDrawer({ companyId, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('info');
  const [details, setDetails] = useState<CompanyDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await companyApi.details(companyId);
      setDetails(data);
    } catch {
      toast.error('Error al cargar los detalles de la empresa.');
      onClose();
    } finally {
      setLoading(false);
    }
  }, [companyId, onClose]);

  useEffect(() => { loadDetails(); }, [loadDetails]);

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full z-50 w-full max-w-2xl bg-surface shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">
              {details ? details.nombre : `Empresa #${companyId}`}
            </h2>
            {details && (
              <p className="text-xs text-text-muted mt-0.5">{details.razonSocial} · {details.activaLabel}</p>
            )}
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-text-secondary p-1">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <Spinner />
          ) : details ? (
            <>
              {activeTab === 'info' && <InfoTab details={details} />}
              {activeTab === 'estado' && <EstadoTab details={details} onSaved={loadDetails} />}
              {activeTab === 'plan' && <PlanTab details={details} onSaved={loadDetails} />}
              {activeTab === 'mrr' && <MrrTab companyId={companyId} />}
              {activeTab === 'pagos' && <PagosTab details={details} onSaved={loadDetails} />}
              {activeTab === 'bonificaciones' && <BonificacionesTab details={details} />}
              {activeTab === 'config' && <ConfigTab details={details} onSaved={loadDetails} />}
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}
