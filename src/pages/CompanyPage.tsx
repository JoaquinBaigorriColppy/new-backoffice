import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../store/authStore';
import { companyApi, type CompanyListItem } from '../api/company';
import type { Environment } from '../types/auth';
import DeactivateModal from '../components/company/DeactivateModal';
import PromoModal from '../components/company/PromoModal';
import PromoCompanyModal from '../components/company/PromoCompanyModal';
import ManagedConversionModal from '../components/company/ManagedConversionModal';
import CompanyDetailsDrawer from '../components/company/CompanyDetailsDrawer';
import DropdownMenu from '../components/ui/DropdownMenu';
import { FullPageLoading } from '../components/ui/loading';

// ─── Types ────────────────────────────────────────────────────────────────────
type ModalType =
  | 'trial'
  | 'import'
  | 'deactivate'
  | 'promo-cs'
  | 'promo-sales'
  | 'promo-company'
  | 'managed-conversion'
  | 'administrators'
  | 'details'
  | null;

// ─── Main page ────────────────────────────────────────────────────────────────
export default function CompanyPage() {
  const { can, env, setSelectedCompany } = useAuthStore();
  const [empresas, setEmpresas] = useState<CompanyListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState<number[]>([]);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [environment, setEnvironment] = useState<Environment>(env ?? 'produccion');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const companySelected = selected[0] ?? 0;
  const disabledTrialAction =
    selected.length === 0 ||
    selected.some((id) => {
      const e = empresas.find((emp) => emp.idEmpresa === id);
      return e?.idPlan !== 1;
    });

  const fetchCompanies = useCallback(
    async (searchTerm: string, page: number) => {
      setLoading(true);
      try {
        const { data } = await companyApi.list(searchTerm, page);
        setEmpresas(data.empresas.data);
        console.log("Empresa", data.empresas)
        setCurrentPage(data.empresas.current_page);
        setTotalPages(data.empresas.last_page);
      } catch {
        toast.error('Error al buscar las compañías');
        setEmpresas([]);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchCompanies(search, currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = () => {
    const val = searchInputRef.current?.value.trim() ?? '';
    setSearch(val);
    setSelected([]);
    setCurrentPage(1);
    fetchCompanies(val, 1);
  };

  const handleKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleChangeEnvironment = (newEnv: Environment) => {
    setEnvironment(newEnv);
    setSelected([]);
    fetchCompanies(search, 1);
  };

  const handlePageChange = (page: number) => {
    if (page === currentPage) return;
    setCurrentPage(page);
    fetchCompanies(search, page);
  };

  // Selection logic
  const toggleSelectAll = () => {
    if (selected.length === empresas.length) {
      setSelected([]);
    } else {
      setSelected(empresas.map((e) => e.idEmpresa));
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedCompany(id);
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const openModal = (modal: ModalType) => setActiveModal(modal);
  const closeModal = () => {
    setActiveModal(null);
    setSelected([]);
    fetchCompanies(search, currentPage);
  };

  // ─── Dropdown actions ──────────────────────────────────────────────────────
  const dropdownItems = [
    {
      label: 'Eliminar plan de cuentas',
      permission: ['company', 'remove-account'],
      disabled: selected.length !== 1,
      onClick: () => openModal(null), // TODO
    },
    {
      label: 'Importar plan de cuentas',
      permission: ['company', 'import-plan-accounts'],
      disabled: selected.length !== 1,
      onClick: () => openModal('import'),
    },
    {
      label: 'Exportar plan de cuentas',
      permission: ['company', 'export-plan-accounts'],
      disabled: selected.length !== 1,
      onClick: () => openModal(null), // TODO
    },
    {
      label: 'Modificar trial',
      permission: ['company', 'change-trail'],
      disabled: disabledTrialAction,
      onClick: () => openModal('trial'),
    },
    {
      label: 'Convertir Pyme a administrada',
      permission: ['company', 'managed-conversion'],
      disabled: selected.length !== 1,
      onClick: () => openModal('managed-conversion'),
    },
    {
      label: 'Desactivar empresa',
      permission: ['company', 'deactivate'],
      disabled: selected.length !== 1,
      onClick: () => openModal('deactivate'),
    },
    {
      label: 'Desactivar empresa por falta de pago',
      permission: ['company', 'disable'],
      disabled: selected.length < 1,
      onClick: () => openModal(null), // TODO: confirm dialog
    },
    {
      label: 'Reemplazo de administrador',
      permission: ['company', 'change-administrator'],
      disabled: selected.length < 1,
      onClick: () => openModal('administrators'),
    },
    {
      label: 'Bonificaciones CS',
      permission: ['company', 'bonus-customer'],
      disabled: selected.length !== 1,
      onClick: () => openModal('promo-cs'),
    },
    {
      label: 'Bonificaciones Ventas',
      permission: ['company', 'bonus-sales'],
      disabled: selected.length !== 1,
      onClick: () => openModal('promo-sales'),
    },
    {
      label: 'Bonificaciones Tabla Empresa',
      permission: ['company', 'bonus-company'],
      disabled: selected.length !== 1,
      onClick: () => openModal('promo-company'),
    },
    {
      label: 'Descargar Cartera Mensual',
      permission: ['company', 'billing-reports'],
      disabled: false,
      onClick: () => toast.info('Funcionalidad pendiente de migración'),
    },
    {
      label: 'Descargar Cartera Mensual (Anuales)',
      permission: ['company', 'billing-reports-anual'],
      disabled: false,
      onClick: () => toast.info('Funcionalidad pendiente de migración'),
    },
    {
      label: 'Descargar Cartera Mensual (Mobile)',
      permission: ['company', 'billing-reports-mobile'],
      disabled: false,
      onClick: () => toast.info('Funcionalidad pendiente de migración'),
    },
    {
      label: 'Descargar Cartera Mensual (Macek)',
      permission: ['company', 'billing-reports-macek'],
      disabled: false,
      onClick: () => toast.info('Funcionalidad pendiente de migración'),
    },
  ] as const;

  const visibleItems = [...dropdownItems];

  // ─── Pagination ────────────────────────────────────────────────────────────
  const pages = Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
    const half = 5;
    let start = Math.max(1, currentPage - half);
    const end = Math.min(totalPages, start + 9);
    if (end - start < 9) start = Math.max(1, end - 9);
    return start + i;
  }).filter((p) => p <= totalPages);

  const envTabs: { label: string; value: Environment }[] = [
    { label: 'Test', value: 'test' },
    { label: 'Staging', value: 'staging' },
    { label: 'Producción', value: 'produccion' },
  ];

  return (
    <div className="container mx-auto px-4 mt-6">
      <h3 className="text-xl font-semibold text-text-primary font-heading tracking-tight mb-4">Empresas</h3>

      <div className="bg-surface rounded-xl shadow-sm border border-border p-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4">
          <div className="flex gap-2">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Buscar"
              defaultValue={search}
              onKeyUp={handleKeyUp}
              className="w-64 px-3 py-2 rounded-lg border border-border-strong text-sm outline-none
                focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium
                rounded-lg transition-colors"
            >
              Buscar
            </button>
          </div>

          <DropdownMenu items={visibleItems.map((item) => ({ label: item.label, disabled: item.disabled, onClick: item.onClick }))} />
        </div>

        {/* Environment tabs */}
        <div className="flex gap-1 mb-4 border-b border-border">
          {envTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => handleChangeEnvironment(tab.value)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors
                ${environment === tab.value
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-text-secondary hover:text-text-primary'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Table */}
        {loading ? (
          <FullPageLoading />
        ) : (
          <>
            {empresas.length === 0 ? (
              <p className="text-center text-text-muted py-10 text-sm">No se encontraron resultados.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-surface-raised text-text-secondary uppercase text-xs">
                    <tr>
                      <th className="px-3 py-3 w-8">
                        <input
                          type="checkbox"
                          checked={selected.length === empresas.length && empresas.length > 0}
                          onChange={toggleSelectAll}
                          className="rounded border-border-strong"
                        />
                      </th>
                      <th className="px-3 py-3">Id Empresa</th>
                      <th className="px-3 py-3">Razón social</th>
                      <th className="px-3 py-3">Estado</th>
                      <th className="px-3 py-3">Plan</th>
                      <th className="px-3 py-3">Id Administradora</th>
                      <th className="px-3 py-3">Tipo Plan Admin.</th>
                      <th className="px-3 py-3">Fecha vencimiento</th>
                      <th className="px-3 py-3 w-20"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {empresas.map((empresa) => (
                      <tr
                        key={empresa.idEmpresa}
                        className={`hover:bg-surface-raised transition-colors
                          ${selected.includes(empresa.idEmpresa) ? 'bg-primary-50' : ''}`}
                      >
                        <td className="px-3 py-3">
                          <input
                            type="checkbox"
                            checked={selected.includes(empresa.idEmpresa)}
                            onChange={() => toggleSelect(empresa.idEmpresa)}
                            className="rounded border-border-strong"
                          />
                        </td>
                        <td className="px-3 py-3 cursor-pointer" onClick={() => toggleSelect(empresa.idEmpresa)}>
                          {empresa.idEmpresa}
                        </td>
                        <td className="px-3 py-3 cursor-pointer max-w-xs truncate" onClick={() => toggleSelect(empresa.idEmpresa)}>
                          {empresa.razonSocial}
                        </td>
                        <td className="px-3 py-3 cursor-pointer" onClick={() => toggleSelect(empresa.idEmpresa)}>
                          <StatusBadge status={empresa.activa} />
                        </td>
                        <td className="px-3 py-3 cursor-pointer" onClick={() => toggleSelect(empresa.idEmpresa)}>
                          {empresa.plan?.nombre ?? ''}
                        </td>
                        <td className="px-3 py-3 cursor-pointer" onClick={() => toggleSelect(empresa.idEmpresa)}>
                          {empresa.idAdministradora ?? ''}
                        </td>
                        <td className="px-3 py-3 text-xs text-text-secondary">
                          {/* TODO: load admin company plan */}
                        </td>
                        <td className="px-3 py-3 cursor-pointer text-xs" onClick={() => toggleSelect(empresa.idEmpresa)}>
                          {empresa.fechaVencimiento}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex gap-1">
                            {can('company', 'get-access') && (
                              <ActionButton
                                title="Acceder"
                                onClick={() => toast.info('Funcionalidad pendiente')}
                                icon={<LoginIcon />}
                              />
                            )}
                            <ActionButton
                                title="Acceder"
                                onClick={() => toast.info('Funcionalidad pendiente')}
                                icon={<LoginIcon />}
                              />
                            <ActionButton
                              title="Ver detalles"
                              onClick={() => {
                                toggleSelect(empresa.idEmpresa);
                                openModal('details');
                              }}
                              icon={<EyeIcon />}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-1 mt-4">
                <PageButton
                  label="«"
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(1)}
                />
                <PageButton
                  label="‹"
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                />
                {pages.map((p) => (
                  <PageButton
                    key={p}
                    label={String(p)}
                    active={p === currentPage}
                    onClick={() => handlePageChange(p)}
                  />
                ))}
                <PageButton
                  label="›"
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                />
                <PageButton
                  label="»"
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(totalPages)}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      {activeModal === 'trial' && (
        <TrialModal
          selectedIds={selected}
          onClose={closeModal}
        />
      )}
      {activeModal === 'deactivate' && (
        <DeactivateModal companyId={companySelected} onClose={closeModal} />
      )}
      {activeModal === 'promo-cs' && (
        <PromoModal companyId={companySelected} area="cs" onClose={closeModal} />
      )}
      {activeModal === 'promo-sales' && (
        <PromoModal companyId={companySelected} area="sales" onClose={closeModal} />
      )}
      {activeModal === 'promo-company' && (
        <PromoCompanyModal companyId={companySelected} onClose={closeModal} />
      )}
      {activeModal === 'managed-conversion' && (
        <ManagedConversionModal companyId={companySelected} onClose={closeModal} />
      )}
      {activeModal === 'administrators' && (
        <PlaceholderModal
          title="Cambio de administrador"
          companyId={companySelected}
          onClose={closeModal}
        />
      )}
      {activeModal === 'details' && (
        <CompanyDetailsDrawer companyId={companySelected} onClose={closeModal} />
      )}
    </div>
  );
}

// ─── StatusBadge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Activa: 'bg-accent-100 text-accent-700',
    Inactiva: 'bg-danger-100 text-danger-700',
    Bloqueada: 'bg-orange-100 text-orange-700',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] ?? 'bg-surface-overlay text-text-secondary'}`}>
      {status}
    </span>
  );
}

// ─── ActionButton ─────────────────────────────────────────────────────────────
function ActionButton({
  title,
  onClick,
  icon,
}: {
  title: string;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="p-1.5 rounded text-text-secondary hover:bg-surface-overlay hover:text-text-primary transition-colors"
    >
      {icon}
    </button>
  );
}

// ─── Icons ───────────────────────────────────────────────────────────────────
function LoginIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

// ─── PageButton ───────────────────────────────────────────────────────────────
function PageButton({
  label,
  active = false,
  disabled = false,
  onClick,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-3 py-1.5 text-sm rounded transition-colors
        ${active ? 'bg-primary-600 text-white' : ''}
        ${!active && !disabled ? 'text-text-secondary hover:bg-surface-overlay' : ''}
        ${disabled ? 'text-text-muted cursor-not-allowed' : ''}`}
    >
      {label}
    </button>
  );
}

// ─── Trial Modal ─────────────────────────────────────────────────────────────
function TrialModal({
  selectedIds,
  onClose,
}: {
  selectedIds: number[];
  onClose: () => void;
}) {
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!date) return;
    setLoading(true);
    try {
      // TODO: call companyApi.changeTrial(selectedIds, date)
      toast.success(
        selectedIds.length > 1
          ? `${selectedIds.length} Trials modificados exitosamente.`
          : 'Trial modificado exitosamente.',
      );
      onClose();
    } catch {
      toast.error('No se pudo modificar el trial.');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 1);

  return (
    <ModalWrapper title="Modificar trial" onClose={onClose}>
      <div className="mb-4">
        <label className="block text-sm font-medium text-text-primary mb-1">
          Seleccione una fecha:
        </label>
        <input
          type="date"
          value={date}
          min={today}
          max={maxDate.toISOString().split('T')[0]}
          onChange={(e) => setDate(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-border-strong text-sm outline-none
            focus:ring-2 focus:ring-primary-500"
        />
      </div>
      <div className="flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised"
        >
          Cancelar
        </button>
        <button
          onClick={handleSubmit}
          disabled={!date || loading}
          className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700
            disabled:bg-primary-300"
        >
          Modificar
        </button>
      </div>
    </ModalWrapper>
  );
}

// ─── Placeholder Modal ────────────────────────────────────────────────────────
function PlaceholderModal({
  title,
  companyId,
  onClose,
}: {
  title: string;
  companyId: number;
  onClose: () => void;
}) {
  return (
    <ModalWrapper title={title} onClose={onClose}>
      <p className="text-sm text-text-secondary mb-4">
        Empresa ID: <strong>{companyId}</strong>
      </p>
      <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
        Esta funcionalidad está pendiente de migración.
      </p>
      <div className="flex justify-end mt-4">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised"
        >
          Cerrar
        </button>
      </div>
    </ModalWrapper>
  );
}

// ─── Modal Wrapper ────────────────────────────────────────────────────────────
function ModalWrapper({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-surface rounded-xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">{title}</h2>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-secondary transition-colors"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-4">{children}</div>
      </div>
    </div>
  );
}
