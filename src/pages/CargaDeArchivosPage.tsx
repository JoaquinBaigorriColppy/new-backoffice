import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../store/authStore';
import { filesApi, type InflationRate } from '../api/files';

const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

// ─── AGIP Card ────────────────────────────────────────────────────────────────
function AgipCard() {
  const [fileName, setFileName] = useState('Seleccioná el archivo para cargar');
  const [lastDate, setLastDate] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    filesApi.agipLastUpload()
      .then(({ data }) => {
        if (data.length > 0 && data[0].fecha_desde) {
          const d = new Date(data[0].fecha_desde);
          const nextMonth = d.getMonth() === 11 ? 0 : d.getMonth() + 1;
          const nextYear = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
          setLastDate(`${MONTHS_ES[nextMonth]} ${nextYear}`);
        }
      })
      .catch(() => {});
  }, []);

  const handleImport = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) { toast.warning('Seleccioná un archivo primero.'); return; }
    if (!file.name.endsWith('.rar')) { toast.warning('El archivo debe ser un .rar'); return; }

    setUploading(true);
    try {
      await filesApi.agipImport(file);
      toast.success('Archivo importado correctamente.');
      setFileName('Seleccioná el archivo para cargar');
      if (fileRef.current) fileRef.current.value = '';
    } catch {
      toast.error('Error al importar archivo.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-surface rounded-xl border border-border-strong shadow-sm p-5">
      <h5 className="text-base font-semibold text-text-primary font-heading tracking-tight mb-1 border-b border-border pb-2">
        Alícuotas AGIP
      </h5>
      <p className="text-sm text-text-secondary mt-3 mb-4">
        Cargá el archivo con alícuotas de IIBB de la provincia de CABA.
      </p>

      <div className="mb-4">
        <label className="block text-sm font-medium text-text-primary mb-2">Archivo</label>
        <div className="flex items-center gap-2">
          <span className="flex-1 px-3 py-2 text-sm text-text-muted border border-border-strong rounded-lg truncate">
            {fileName}
          </span>
          <label className="relative cursor-pointer px-3 py-2 bg-surface-overlay hover:bg-surface-overlay rounded-lg text-sm text-text-primary font-medium transition-colors">
            Examinar
            <input
              ref={fileRef}
              type="file"
              accept=".rar"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => setFileName(e.target.files?.[0]?.name ?? 'Seleccioná el archivo para cargar')}
            />
          </label>
        </div>
        {lastDate && (
          <p className="mt-2 text-xs text-text-muted">Último archivo subido: {lastDate}</p>
        )}
      </div>

      <button
        onClick={handleImport}
        disabled={uploading}
        className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700
          disabled:bg-primary-300 rounded-lg transition-colors"
      >
        {uploading ? 'Cargando...' : 'Cargar'}
      </button>
    </div>
  );
}

// ─── Ajuste por Inflación Card ─────────────────────────────────────────────────
function InflacionCard() {
  const [importe, setImporte] = useState('');
  const [lastTwo, setLastTwo] = useState<InflationRate[]>([]);
  const [nextDate, setNextDate] = useState('');
  const [isCurrentMonth, setIsCurrentMonth] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = () => {
    filesApi.inflationList()
      .then(({ data }) => {
        const rows = data.data;
        if (rows.length < 2) return;

        setLastTwo([rows[1], rows[0]]);

        const latest = new Date(rows[0].periodo);
        const nextMonth = latest.getMonth() === 11 ? 0 : latest.getMonth() + 1;
        const nextYear = latest.getMonth() === 11 ? latest.getFullYear() + 1 : latest.getFullYear();
        setNextDate(MONTHS_ES[nextMonth]);

        // Disable if current month is already loaded
        const now = new Date();
        setIsCurrentMonth(
          now.getMonth() === latest.getMonth() && now.getFullYear() === latest.getFullYear(),
        );
      })
      .catch(() => {});
  };

  useEffect(() => { loadData(); }, []);

  const handleInsert = async () => {
    if (!importe) { toast.warning('Ingresá el importe.'); return; }

    // periodo = first day of the month AFTER the latest record
    const rows = lastTwo;
    const latest = rows.length > 0 ? new Date(rows[1]?.periodo) : new Date();
    latest.setMonth(latest.getMonth() + 1);
    latest.setDate(1);
    const periodo = latest.toISOString().slice(0, 10);

    setSaving(true);
    try {
      const { data } = await filesApi.inflationCreate(periodo, Number(importe));
      if ((data as { conflict?: boolean }).conflict) {
        toast.warning('El periodo ya existe.');
      } else {
        toast.success('Importe actualizado correctamente.');
        setImporte('');
        loadData();
      }
    } catch {
      toast.error('Error al cargar el valor de ajuste por inflación.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-surface rounded-xl border border-border-strong shadow-sm p-5">
      <h5 className="text-base font-semibold text-text-primary font-heading tracking-tight mb-1 border-b border-border pb-2">
        Ajuste por inflación
      </h5>
      <p className="text-sm text-text-secondary mt-3 mb-4">
        Ingresá el importe del mes en curso para guardarlo en la base de datos.
      </p>

      {lastTwo.length === 2 && (
        <div className="text-sm text-text-secondary mb-4 space-y-1">
          <div>{MONTHS_ES[new Date(lastTwo[0].periodo).getMonth() + 1] ?? MONTHS_ES[0]} : {lastTwo[0].indice}</div>
          <div>{MONTHS_ES[new Date(lastTwo[1].periodo).getMonth() + 1] ?? MONTHS_ES[0]} : {lastTwo[1].indice}</div>
        </div>
      )}

      <div className="mb-4">
        <label className="block text-sm font-medium text-text-primary mb-2">
          Importe mes {nextDate.toLowerCase()}
        </label>
        <input
          type="text"
          value={importe}
          onChange={(e) => setImporte(e.target.value)}
          disabled={isCurrentMonth}
          placeholder="Ingresá el importe"
          className="w-64 px-3 py-2 text-sm border border-border-strong rounded-lg outline-none
            focus:ring-2 focus:ring-primary-500 disabled:bg-surface-overlay disabled:text-text-muted"
        />
      </div>

      <button
        onClick={handleInsert}
        disabled={isCurrentMonth || saving}
        className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700
          disabled:bg-primary-300 rounded-lg transition-colors"
      >
        {saving ? 'Guardando...' : 'Cargar'}
      </button>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function CargaDeArchivosPage() {
  const { permissions, can } = useAuthStore();

  const showAgip = !permissions['files'] || can('files', 'add-files');
  const showInflacion = !permissions['inflation'] || can('inflation', 'read-rate');

  return (
    <div className="container mx-auto px-4 mt-6">
      <h3 className="text-xl font-semibold text-text-primary font-heading tracking-tight mb-4">Carga de Archivos</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {showAgip && <AgipCard />}
        {showInflacion && <InflacionCard />}
      </div>
    </div>
  );
}
