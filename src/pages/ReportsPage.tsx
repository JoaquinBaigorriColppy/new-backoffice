import { useState } from 'react';
import { toast } from 'react-toastify';
import { reportsApi } from '../api/reports';

// ─── Types ────────────────────────────────────────────────────────────────────

type ModalType = 'mrr' | 'churn' | 'churnAdmin' | 'upsell' | 'downsell' | 'bonus' | null;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function splitYearMonth(ym: string): [string, string] {
  const [year, month] = ym.split('-');
  return [year, month];
}

function formatDateParam(dateStr: string): string {
  // Input: "2024-03-15" → Output: "20240315"
  return dateStr.replace(/-/g, '');
}

// ─── Report Card ──────────────────────────────────────────────────────────────

interface ReportCardProps {
  title: string;
  description: string;
  onGenerate: () => void;
}

function ReportCard({ title, description, onGenerate }: ReportCardProps) {
  return (
    <div className="bg-surface rounded-xl border border-border shadow-sm p-5 flex flex-col">
      <h4 className="text-base font-semibold text-text-primary font-heading tracking-tight mb-2">{title}</h4>
      <p className="text-sm text-text-secondary flex-1">{description}</p>
      <button
        onClick={onGenerate}
        className="mt-4 self-start text-sm font-medium text-primary-600 hover:text-primary-800 hover:underline"
      >
        Generar
      </button>
    </div>
  );
}

// ─── Month Picker Modal ───────────────────────────────────────────────────────

interface MonthModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  onSubmit: (year: string, month: string) => Promise<void>;
  loading: boolean;
}

function MonthModal({ title, open, onClose, onSubmit, loading }: MonthModalProps) {
  const [value, setValue] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value) return;
    const [year, month] = splitYearMonth(value);
    await onSubmit(year, month);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm bg-surface rounded-xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">{title}</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-secondary">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Mes del reporte</label>
            <input
              type="month"
              min="2018-01"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg border border-border-strong text-sm outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!value || loading}
              className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:bg-primary-300"
            >
              {loading ? 'Generando...' : 'Generar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Bonus Date Range Modal ───────────────────────────────────────────────────

interface BonusModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (fromDate: string, toDate: string) => Promise<void>;
  loading: boolean;
}

function BonusModal({ open, onClose, onSubmit, loading }: BonusModalProps) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to) return;
    await onSubmit(formatDateParam(from), formatDateParam(to));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm bg-surface rounded-xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">Bonificaciones Vigentes</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-secondary">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Fecha Desde</label>
              <input
                type="date"
                min="2018-01-01"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-lg border border-border-strong text-sm outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Fecha Hasta</label>
              <input
                type="date"
                min="2018-01-01"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-lg border border-border-strong text-sm outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!from || !to || loading}
              className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:bg-primary-300"
            >
              {loading ? 'Generando...' : 'Generar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ReportsPage() {
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [loading, setLoading] = useState(false);

  const closeModal = () => setActiveModal(null);

  const handleBilling = async () => {
    setLoading(true);
    try {
      const { data } = await reportsApi.billing();
      reportsApi.downloadBlob(data, 'reporte-facturacion.csv');
      toast.success('Reporte de Facturación exportado correctamente.');
    } catch {
      toast.error('No se pudo exportar el Reporte de Facturación.');
    } finally {
      setLoading(false);
    }
  };

  const handleMonthReport = async (
    type: Exclude<ModalType, 'bonus' | null>,
    year: string,
    month: string,
  ) => {
    setLoading(true);
    try {
      let res;
      if (type === 'mrr') res = await reportsApi.mrr(year, month);
      else if (type === 'churn') res = await reportsApi.churn(year, month);
      else if (type === 'churnAdmin') res = await reportsApi.churnAdmin(year, month);
      else if (type === 'upsell') res = await reportsApi.upsell(year, month);
      else res = await reportsApi.downsell(year, month);

      const labels: Record<string, string> = {
        mrr: 'MRR',
        churn: 'Churn',
        churnAdmin: 'Churn Administradas',
        upsell: 'Upsell',
        downsell: 'Downsell',
      };
      reportsApi.downloadBlob(res.data, `reporte-${type}-${year}-${month}.csv`);
      toast.success(`Reporte de ${labels[type]} exportado correctamente.`);
      closeModal();
    } catch {
      toast.error('No se pudo exportar el reporte.');
    } finally {
      setLoading(false);
    }
  };

  const handleBonus = async (fromDate: string, toDate: string) => {
    setLoading(true);
    try {
      const { data } = await reportsApi.bonus(fromDate, toDate);
      reportsApi.downloadBlob(data, `reporte-bonificaciones-${fromDate}-${toDate}.csv`);
      toast.success('Reporte de Bonificaciones exportado correctamente.');
      closeModal();
    } catch {
      toast.error('No se pudo exportar el Reporte de Bonificaciones.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 mt-6">
      <h3 className="text-xl font-semibold text-text-primary font-heading tracking-tight mb-4">Reportes</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <ReportCard
          title="Facturación"
          description="Genera el detalle para implementar la facturación mensual y corresponde al mes en curso."
          onGenerate={handleBilling}
        />
        <ReportCard
          title="MRR"
          description="Calculo base del MRR por Año / Mes. Se genera al principio de cada mes."
          onGenerate={() => setActiveModal('mrr')}
        />
        <ReportCard
          title="Churn"
          description="Churn del mes. Seleccionar siempre el mes previo al actual para un cálculo correcto."
          onGenerate={() => setActiveModal('churn')}
        />
        <ReportCard
          title="Churn Administradas"
          description="Churn Administradas del mes. Seleccionar siempre el mes previo al actual para un cálculo correcto."
          onGenerate={() => setActiveModal('churnAdmin')}
        />
        <ReportCard
          title="Upsell Mensual"
          description="Detalle de Upselling del mes seleccionado."
          onGenerate={() => setActiveModal('upsell')}
        />
        <ReportCard
          title="Downsell Mensual"
          description="Detalle de Downselling del mes seleccionado."
          onGenerate={() => setActiveModal('downsell')}
        />
        <ReportCard
          title="Bonificaciones"
          description="Listado de bonificaciones vigentes en el rango de fechas seleccionado."
          onGenerate={() => setActiveModal('bonus')}
        />
      </div>

      {/* Month modals */}
      <MonthModal
        title="MRR Mensual"
        open={activeModal === 'mrr'}
        onClose={closeModal}
        onSubmit={(y, m) => handleMonthReport('mrr', y, m)}
        loading={loading}
      />
      <MonthModal
        title="Churn Mensual"
        open={activeModal === 'churn'}
        onClose={closeModal}
        onSubmit={(y, m) => handleMonthReport('churn', y, m)}
        loading={loading}
      />
      <MonthModal
        title="Churn Administradas Mensual"
        open={activeModal === 'churnAdmin'}
        onClose={closeModal}
        onSubmit={(y, m) => handleMonthReport('churnAdmin', y, m)}
        loading={loading}
      />
      <MonthModal
        title="Upsell Mensual"
        open={activeModal === 'upsell'}
        onClose={closeModal}
        onSubmit={(y, m) => handleMonthReport('upsell', y, m)}
        loading={loading}
      />
      <MonthModal
        title="Downsell Mensual"
        open={activeModal === 'downsell'}
        onClose={closeModal}
        onSubmit={(y, m) => handleMonthReport('downsell', y, m)}
        loading={loading}
      />

      {/* Bonus modal */}
      <BonusModal
        open={activeModal === 'bonus'}
        onClose={closeModal}
        onSubmit={handleBonus}
        loading={loading}
      />
    </div>
  );
}
