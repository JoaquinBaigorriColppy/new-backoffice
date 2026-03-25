import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-toastify';
import { historyApi, type HistoryItem } from '../api/history';
import { FullPageLoading } from '../components/ui/loading';

export default function HistoryPage() {
  const [histories, setHistories] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const fetchHistory = useCallback(async (searchTerm: string, page: number) => {
    setLoading(true);
    try {
      // If numeric, find by ID
      if (searchTerm && !isNaN(parseInt(searchTerm))) {
        const { data } = await historyApi.findById(parseInt(searchTerm));
        setHistories(data.length > 0 ? [data[0]] : []);
        setCurrentPage(1);
        setTotalPages(1);
      } else {
        const { data } = await historyApi.list(searchTerm, page);
        setHistories(data.data);
        setCurrentPage(data.current_page);
        setTotalPages(data.last_page);
      }
    } catch {
      toast.error('Error al cargar el historial.');
      setHistories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory('', 1);
  }, [fetchHistory]);

  const handleSearch = () => {
    const val = searchRef.current?.value.trim() ?? '';
    setSearch(val);
    setCurrentPage(1);
    fetchHistory(val, 1);
  };

  const handleKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handlePageChange = (page: number) => {
    if (page === currentPage) return;
    setCurrentPage(page);
    fetchHistory(search, page);
  };

  const pages = Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
    let start = Math.max(1, currentPage - 5);
    const end = Math.min(totalPages, start + 9);
    if (end - start < 9) start = Math.max(1, end - 9);
    return start + i;
  }).filter((p) => p <= totalPages);

  return (
    <div className="container mx-auto px-4 mt-6">
      <h3 className="text-xl font-semibold text-text-primary font-heading tracking-tight mb-4">Historial</h3>

      <div className="bg-surface rounded-xl shadow-sm border border-border p-4">
        {/* Toolbar */}
        <div className="flex gap-2 mb-4">
          <input
            ref={searchRef}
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

        {/* Table */}
        {loading ? (
          <FullPageLoading />
        ) : histories.length === 0 ? (
          <p className="text-center text-text-muted py-10 text-sm">No hay registros.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface-raised text-text-secondary uppercase text-xs">
                <tr>
                  <th className="px-3 py-3">ID</th>
                  <th className="px-3 py-3">Acción</th>
                  <th className="px-3 py-3">Usuario</th>
                  <th className="px-3 py-3">Correo</th>
                  <th className="px-3 py-3">Entorno</th>
                  <th className="px-3 py-3">Fecha y hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {histories.map((h) => (
                  <tr key={h.id} className="hover:bg-surface-raised">
                    <td className="px-3 py-3 text-text-secondary">{h.id}</td>
                    <td className="px-3 py-3">{h.accion}</td>
                    <td className="px-3 py-3">{h.usuario}</td>
                    <td className="px-3 py-3 text-text-secondary">{h.mail}</td>
                    <td className="px-3 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
                        {h.entorno}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-text-secondary">{h.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-1 mt-4">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-sm rounded-lg border border-border-strong text-text-secondary
                hover:bg-surface-raised disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ‹
            </button>
            {pages.map((p) => (
              <button
                key={p}
                onClick={() => handlePageChange(p)}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                  p === currentPage
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : 'border-border-strong text-text-secondary hover:bg-surface-raised'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-sm rounded-lg border border-border-strong text-text-secondary
                hover:bg-surface-raised disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ›
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
