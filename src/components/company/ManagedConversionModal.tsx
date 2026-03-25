import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { companyApi } from '../../api/company';

interface Props {
  companyId: number;
  onClose: () => void;
}

interface FormData {
  convert_reason: string;
  immediate_conversion: boolean;
  convert_at: string;
}

interface FoundCompany {
  idEmpresa: number;
  nombre: string;
  activa: number;
  activaLabel: string;
  isContador: number;
}

const inputClass = 'w-full px-3 py-2 rounded-lg border border-border-strong text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500';
const labelClass = 'block text-sm font-medium text-text-primary mb-1';

export default function ManagedConversionModal({ companyId, onClose }: Props) {
  const [searchId, setSearchId] = useState('');
  const [foundCompany, setFoundCompany] = useState<FoundCompany | null>(null);
  const [adminCount, setAdminCount] = useState<number | null>(null);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch } = useForm<FormData>({
    defaultValues: { immediate_conversion: false },
  });

  const immediateConversion = watch('immediate_conversion');

  const handleSearch = async () => {
    const id = parseInt(searchId);
    if (!id) return;
    setSearching(true);
    try {
      const [{ data: company }, { data: adminData }] = await Promise.all([
        companyApi.findCompany(id),
        companyApi.getCompanyAdmin(id),
      ]);
      setFoundCompany(company);
      setAdminCount(adminData.count ?? 0);
    } catch {
      toast.error('No se encontró la empresa.');
      setFoundCompany(null);
      setAdminCount(null);
    } finally {
      setSearching(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await companyApi.managedConversion(companyId, {
        convert_reason: data.convert_reason,
        immediate_conversion: data.immediate_conversion,
        convert_at: data.immediate_conversion ? undefined : data.convert_at,
      });
      toast.success('Empresa convertida a administrada correctamente.');
      onClose();
    } catch {
      toast.error('No se pudo realizar la conversión.');
    } finally {
      setLoading(false);
    }
  };

  const isInactive = foundCompany && foundCompany.activa !== 0;
  const isContador = foundCompany?.isContador === 1;
  const hasAdmins = adminCount !== null && adminCount > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-surface rounded-xl shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">Convertir Pyme a administrada</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-secondary">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Search administradora */}
          <div>
            <label className={labelClass}>Buscar empresa administradora por ID</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="ID empresa"
                className={inputClass}
              />
              <button
                type="button"
                onClick={handleSearch}
                disabled={searching}
                className="px-3 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 disabled:bg-primary-400 whitespace-nowrap"
              >
                {searching ? '...' : 'Buscar'}
              </button>
            </div>
          </div>

          {/* Company info & alerts */}
          {foundCompany && (
            <div className="space-y-2">
              <div className="p-3 bg-surface-raised rounded-lg text-sm">
                <p className="font-medium text-text-primary">{foundCompany.nombre}</p>
                <p className="text-text-secondary">ID: {foundCompany.idEmpresa} · Estado: {foundCompany.activaLabel}</p>
              </div>

              {isInactive && (
                <div className="p-3 bg-danger-50 border border-danger-200 rounded-lg text-sm text-danger-700">
                  La empresa administradora está inactiva.
                </div>
              )}
              {isContador && (
                <div className="p-3 bg-warning-50 border border-warning-200 rounded-lg text-sm text-warning-700">
                  La empresa es de tipo Contador.
                </div>
              )}
              {hasAdmins && (
                <div className="p-3 bg-primary-50 border border-primary-200 rounded-lg text-sm text-primary-700">
                  Esta empresa ya tiene {adminCount} empresa(s) administrada(s).
                </div>
              )}
            </div>
          )}

          {/* Conversion form */}
          <form id="conversion-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className={labelClass}>Motivo de conversión</label>
              <textarea rows={2} className={inputClass} {...register('convert_reason')} />
            </div>

            <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
              <input type="checkbox" {...register('immediate_conversion')} className="rounded border-border-strong" />
              Conversión inmediata
            </label>

            {!immediateConversion && (
              <div>
                <label className={labelClass}>Fecha de conversión</label>
                <input type="month" min="2018-01" className={inputClass} {...register('convert_at')} />
              </div>
            )}
          </form>
        </div>

        <div className="flex justify-end gap-2 px-6 py-4 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="conversion-form"
            disabled={loading}
            className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:bg-primary-400"
          >
            {loading ? 'Convirtiendo...' : 'Convertir'}
          </button>
        </div>
      </div>
    </div>
  );
}
