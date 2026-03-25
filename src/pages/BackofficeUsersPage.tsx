import { useState, useEffect, useCallback, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { backofficeUserApi, type BackofficeUser, type Role } from '../api/users';

interface UserFormData {
  name: string;
  username: string;
  email: string;
  colppy_user_id?: number;
  roles: number;
  password?: string;
  c_password?: string;
  changePassword?: boolean;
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

export default function BackofficeUsersPage() {
  const [users, setUsers] = useState<BackofficeUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<UserFormData>();
  const password = watch('password');

  const fetchUsers = useCallback(async (q: string, page: number) => {
    setLoading(true);
    try {
      const { data } = await backofficeUserApi.list(q, page);
      setUsers(data.data);
      setCurrentPage(data.current_page);
      setTotalPages(data.last_page);
    } catch {
      toast.error('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers('', 1); }, [fetchUsers]);

  const handleSearch = () => {
    const q = searchRef.current?.value.trim() ?? '';
    setSearch(q);
    fetchUsers(q, 1);
  };

  const openCreate = async () => {
    reset({ roles: undefined, password: '', c_password: '' });
    setShowPassword(true);
    setEditingId(null);
    setModal('create');
    const { data } = await backofficeUserApi.getRoles();
    setRoles(data);
  };

  const openEdit = async (user: BackofficeUser) => {
    setEditingId(user.id);
    setShowPassword(false);
    setModal('edit');
    const { data: r } = await backofficeUserApi.getRoles();
    setRoles(r);
    reset({
      name: user.name,
      username: user.username,
      email: user.email,
      colppy_user_id: user.colppy_user_id,
      roles: user.roles[0],
      changePassword: false,
    });
  };

  const onSubmit = async (data: UserFormData) => {
    const payload = {
      name: data.name,
      username: data.username.replace(/ /g, '_'),
      email: data.email,
      colppy_user_id: Number(data.colppy_user_id) || 0,
      roles: [data.roles],
      ...(showPassword && data.password ? { password: data.password } : {}),
    };
    try {
      if (modal === 'create') {
        await backofficeUserApi.create({ ...payload, password: data.password! });
        toast.success('Usuario creado correctamente.');
      } else {
        await backofficeUserApi.update(editingId!, payload);
        toast.success('Usuario editado correctamente.');
      }
      setModal(null);
      fetchUsers(search, currentPage);
    } catch {
      toast.error(modal === 'create' ? `El usuario "${payload.username}" ya existe.` : 'No se pudo modificar el usuario.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await backofficeUserApi.delete(id);
      toast.success('Usuario eliminado correctamente.');
      setConfirmDelete(null);
      fetchUsers(search, currentPage);
    } catch {
      toast.error('No se pudo eliminar el usuario.');
    }
  };

  return (
    <div className="container mx-auto px-4 mt-6">
      <h3 className="text-xl font-semibold text-text-primary font-heading tracking-tight mb-4">Usuarios BackOffice</h3>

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
              className="w-64 px-3 py-2 rounded-lg border border-border-strong text-sm outline-none
                focus:ring-2 focus:ring-primary-500"
            />
            <button onClick={handleSearch} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg">
              Buscar
            </button>
          </div>
          <button onClick={openCreate} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg">
            + Nuevo usuario
          </button>
        </div>

        {loading ? <Spinner /> : (
          <>
            {users.length === 0 ? (
              <p className="text-center text-text-muted py-10 text-sm">No se encontraron resultados.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-surface-raised text-text-secondary uppercase text-xs">
                    <tr>
                      <th className="px-3 py-3">ID</th>
                      <th className="px-3 py-3">Usuario</th>
                      <th className="px-3 py-3">Nombre</th>
                      <th className="px-3 py-3">Correo</th>
                      <th className="px-3 py-3">Rol</th>
                      <th className="px-3 py-3">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-surface-raised">
                        <td className="px-3 py-3 text-text-secondary">{u.id}</td>
                        <td className="px-3 py-3 font-medium">{u.username}</td>
                        <td className="px-3 py-3">{u.name}</td>
                        <td className="px-3 py-3 text-text-secondary">{u.email}</td>
                        <td className="px-3 py-3">
                          {u.rolename && (
                            <span className="px-2 py-0.5 rounded-full text-xs bg-purple-100 text-purple-700 font-medium">
                              {u.rolename}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex gap-1">
                            <button
                              onClick={() => openEdit(u)}
                              title="Editar"
                              className="p-1.5 rounded text-text-secondary hover:bg-blue-50 hover:text-primary-600"
                            >
                              <PenIcon />
                            </button>
                            <button
                              onClick={() => setConfirmDelete(u.id)}
                              title="Eliminar"
                              className="p-1.5 rounded text-text-secondary hover:bg-danger-50 hover:text-danger-600"
                            >
                              <TrashIcon />
                            </button>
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

      {/* Create/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-surface rounded-xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight">
                {modal === 'create' ? 'Crear usuario' : 'Editar usuario'}
              </h2>
              <button onClick={() => setModal(null)} className="text-text-muted hover:text-text-secondary">✕</button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Nombre</label>
                <input className={inputClass(!!errors.name)} {...register('name', { required: 'Requerido' })} />
                {errors.name && <p className="mt-1 text-xs text-danger-600">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Usuario</label>
                <input className={inputClass(!!errors.username)} {...register('username', { required: 'Requerido' })} />
                {errors.username && <p className="mt-1 text-xs text-danger-600">{errors.username.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Email</label>
                <input type="email" className={inputClass(!!errors.email)} {...register('email', { required: 'Requerido' })} />
                {errors.email && <p className="mt-1 text-xs text-danger-600">{errors.email.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Usuario Colppy ID</label>
                <input type="number" className={inputClass()} {...register('colppy_user_id')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Rol</label>
                <select className={inputClass(!!errors.roles)} {...register('roles', { required: 'Seleccione un rol' })}>
                  <option value="">— Seleccionar —</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
                {errors.roles && <p className="mt-1 text-xs text-danger-600">{errors.roles.message}</p>}
              </div>
              {modal === 'edit' && (
                <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('changePassword')}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="rounded border-border-strong"
                  />
                  Cambiar contraseña
                </label>
              )}
              {showPassword && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">Contraseña</label>
                    <input
                      type="password"
                      className={inputClass(!!errors.password)}
                      {...register('password', {
                        required: modal === 'create' ? 'Requerida' : false,
                        minLength: { value: 8, message: 'Mínimo 8 caracteres' },
                      })}
                    />
                    {errors.password && <p className="mt-1 text-xs text-danger-600">{errors.password.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">Repetir</label>
                    <input
                      type="password"
                      className={inputClass(!!errors.c_password)}
                      {...register('c_password', {
                        validate: (v) => !password || v === password || 'No coinciden',
                      })}
                    />
                    {errors.c_password && <p className="mt-1 text-xs text-danger-600">{errors.c_password.message}</p>}
                  </div>
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised">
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

      {/* Delete confirm */}
      {confirmDelete !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface rounded-xl shadow-2xl p-6 max-w-sm w-full">
            <h2 className="text-base font-semibold text-text-primary font-heading tracking-tight mb-2">Eliminar usuario</h2>
            <p className="text-sm text-text-secondary mb-4">No podrás revertir este cambio.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 text-sm text-text-secondary border border-border-strong rounded-lg hover:bg-surface-raised">
                Cancelar
              </button>
              <button onClick={() => handleDelete(confirmDelete)} className="px-4 py-2 text-sm text-white bg-danger-600 rounded-lg hover:bg-danger-700">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PenIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
}
function TrashIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
}
