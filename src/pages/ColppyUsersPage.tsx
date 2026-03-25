import { useState, useEffect, useCallback, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { colppyUserApi, type ColppyUser } from '../api/users';
import DropdownMenu from '../components/ui/DropdownMenu';

interface EditFormData {
  idUsuario?: string;
  nombreUsuario?: string;
  telefono?: string;
  usa_wizard?: boolean;
  passwordExpirada?: boolean;
  idUltimaEmpresa?: number;
}

const inputClass = (err?: boolean) =>
  `w-full px-3 py-2 rounded-lg border text-sm outline-none transition
   focus:ring-2 focus:ring-primary-500 focus:border-primary-500
   ${err ? 'border-danger-400 bg-danger-50' : 'border-border-strong bg-surface'}`;

function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <svg className="animate-spin h-8 w-8 text-primary-600" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
      </svg>
    </div>
  );
}

function estadoBadge(estado: string) {
  const colors: Record<string, string> = {
    'Activo': 'bg-accent-100 text-accent-700',
    'Desactivado Admin': 'bg-danger-100 text-danger-700',
    'Desactivado Usuario': 'bg-warning-100 text-warning-700',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[estado] ?? 'bg-surface-overlay text-text-secondary'}`}>
      {estado}
    </span>
  );
}

export default function ColppyUsersPage() {
  const [users, setUsers] = useState<ColppyUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<number[]>([]);
  const [editingUser, setEditingUser] = useState<ColppyUser | null>(null);
  const [companies, setCompanies] = useState<{ IdEmpresa: number; Nombre: string }[]>([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<EditFormData>();

  const fetchUsers = useCallback(async (q: string, page: number) => {
    setLoading(true);
    try {
      const { data } = await colppyUserApi.list(q, page);
      setUsers(data.data);
      setCurrentPage(data.current_page);
      setTotalPages(data.last_page);
    } catch {
      toast.error('Error al cargar usuarios Colppy');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers('', 1); }, [fetchUsers]);

  const handleSearch = () => {
    const q = searchRef.current?.value.trim() ?? '';
    setSearch(q);
    setSelected([]);
    fetchUsers(q, 1);
  };

  const toggleSelect = (userId: number) => {
    setSelected((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const toggleAll = () => {
    if (selected.length === users.length) {
      setSelected([]);
    } else {
      setSelected(users.map((u) => u.userId));
    }
  };

  const handleResetPassword = async () => {
    if (!selected.length) {
      toast.warning('Seleccioná al menos un usuario');
      return;
    }
    try {
      const { data } = await colppyUserApi.resetPassword(selected);
      toast.success(`Contraseña reseteada para ${data.result} usuario(s)`);
      setSelected([]);
    } catch {
      toast.error('Error al blanquear contraseñas');
    }
  };

  const openEdit = async (user: ColppyUser) => {
    setEditingUser(user);
    reset({
      idUsuario: user.idUsuario,
      nombreUsuario: user.nombreUsuario,
      telefono: user.telefono ?? '',
      usa_wizard: !!user.usa_wizard,
      passwordExpirada: !!user.passwordExpirada,
      idUltimaEmpresa: user.idUltimaEmpresa,
    });
    setLoadingCompanies(true);
    try {
      const { data } = await colppyUserApi.companiesByUser(user.userId);
      setCompanies(data.empresas);
    } catch {
      setCompanies([]);
    } finally {
      setLoadingCompanies(false);
    }
  };

  const onEditSubmit = async (formData: EditFormData) => {
    if (!editingUser) return;
    try {
      await colppyUserApi.updateUser({
        id: editingUser.userId,
        idUsuario: formData.idUsuario,
        nombreUsuario: formData.nombreUsuario,
        telefono: formData.telefono,
        usa_wizard: formData.usa_wizard,
        passwordExpirada: formData.passwordExpirada,
        idUltimaEmpresa: Number(formData.idUltimaEmpresa) || undefined,
      });
      toast.success('Usuario actualizado correctamente.');
      setEditingUser(null);
      fetchUsers(search, currentPage);
    } catch {
      toast.error('No se pudo actualizar el usuario.');
    }
  };

  return (
    <div className="container mx-auto px-4 mt-6">
      <h3 className="text-xl font-semibold text-text-primary font-heading tracking-tight mb-4">Usuarios Colppy</h3>

      <div className="bg-surface rounded-xl shadow-sm border border-border p-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4">
          <div className="flex gap-2">
            <input
              ref={searchRef}
              type="text"
              placeholder="Buscar"
              defaultValue={search}
              onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
              className="w-64 px-3 py-2 rounded-lg border border-border-strong text-sm outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button onClick={handleSearch} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg">
              Buscar
            </button>
          </div>
          <DropdownMenu
            variant="blue"
            items={[
              { label: 'Blanquear clave', onClick: handleResetPassword },
            ]}
          />
        </div>

        {/* Selected info */}
        {selected.length > 0 && (
          <p className="text-xs text-primary-600 mb-3">{selected.length} usuario(s) seleccionado(s)</p>
        )}

        {loading ? <Spinner /> : (
          <>
            {users.length === 0 ? (
              <p className="text-center text-text-muted py-10 text-sm">No se encontraron resultados.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-surface-raised text-text-secondary uppercase text-xs">
                    <tr>
                      <th className="px-3 py-3">
                        <input
                          type="checkbox"
                          checked={selected.length === users.length && users.length > 0}
                          onChange={toggleAll}
                          className="rounded border-border-strong"
                        />
                      </th>
                      <th className="px-3 py-3">ID</th>
                      <th className="px-3 py-3">Usuario</th>
                      <th className="px-3 py-3">Estado</th>
                      <th className="px-3 py-3">ID Empresa</th>
                      <th className="px-3 py-3">Empresa</th>
                      <th className="px-3 py-3">Plan</th>
                      <th className="px-3 py-3">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-surface-raised">
                        <td className="px-3 py-3">
                          <input
                            type="checkbox"
                            checked={selected.includes(u.userId)}
                            onChange={() => toggleSelect(u.userId)}
                            className="rounded border-border-strong"
                          />
                        </td>
                        <td className="px-3 py-3 text-text-secondary">{u.idUsuario}</td>
                        <td className="px-3 py-3 font-medium">{u.nombreUsuario}</td>
                        <td className="px-3 py-3">{estadoBadge(u.estado_id)}</td>
                        <td className="px-3 py-3 text-text-secondary">{u.IdEmpresa}</td>
                        <td className="px-3 py-3">{u.Nombre}</td>
                        <td className="px-3 py-3 text-text-secondary">{u.Plan}</td>
                        <td className="px-3 py-3">
                          <button
                            onClick={() => openEdit(u)}
                            title="Editar"
                            className="p-1.5 rounded text-text-secondary hover:bg-primary-50 hover:text-primary-600"
                          >
                            <EyeIcon />
                          </button>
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
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => Math.abs(p - currentPage) <= 4)
                  .map((p) => (
                    <button
                      key={p}
                      onClick={() => { setCurrentPage(p); fetchUsers(search, p); }}
                      className={`px-3 py-1.5 text-sm rounded ${p === currentPage ? 'bg-primary-600 text-white' : 'text-text-secondary hover:bg-surface-overlay'}`}
                    >
                      {p}
                    </button>
                  ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-surface rounded-xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">Editar usuario Colppy</h2>
              <button onClick={() => setEditingUser(null)} className="text-text-muted hover:text-text-secondary">✕</button>
            </div>
            <form onSubmit={handleSubmit(onEditSubmit)} className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">ID Usuario</label>
                <input className={inputClass(!!errors.idUsuario)} {...register('idUsuario')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Nombre de usuario</label>
                <input className={inputClass(!!errors.nombreUsuario)} {...register('nombreUsuario')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Teléfono</label>
                <input className={inputClass()} {...register('telefono')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Última empresa</label>
                {loadingCompanies ? (
                  <p className="text-xs text-text-muted">Cargando empresas...</p>
                ) : (
                  <select className={inputClass()} {...register('idUltimaEmpresa')}>
                    <option value="">— Seleccionar —</option>
                    {companies.map((c) => (
                      <option key={c.IdEmpresa} value={c.IdEmpresa}>{c.IdEmpresa} — {c.Nombre}</option>
                    ))}
                  </select>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                  <input type="checkbox" {...register('usa_wizard')} className="rounded border-border-strong" />
                  Usa wizard
                </label>
                <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                  <input type="checkbox" {...register('passwordExpirada')} className="rounded border-border-strong" />
                  Password expirada
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised"
                >
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function EyeIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}
