import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import ThemeToggle from '../ui/ThemeToggle';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/auth';
import type { UserProfile } from '../../types/auth';

interface ProfileFormData extends Partial<UserProfile> {
  password?: string;
  password_confirmation?: string;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
    isActive
      ? 'bg-white/15 text-white shadow-sm'
      : 'text-gray-300 hover:bg-white/10 hover:text-white'
  }`;

export default function Navbar() {
  const { profile, can, logout, permissions } = useAuthStore();

  // Show link if: permission is granted OR module has no permissions configured in DB yet
  const show = (module: string, permission: string) =>
    !permissions[module] || can(module, permission);
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, watch } = useForm<ProfileFormData>();
  const password = watch('password');

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } finally {
      logout();
      navigate('/login');
    }
  };

  const handleEditProfile = () => {
    if (profile) {
      reset({
        name: profile.name,
        username: profile.username,
        email: profile.email,
        colppy_user_id: profile.colppy_user_id,
      });
    }
    setShowProfile(true);
  };

  const onProfileSubmit = async (data: ProfileFormData) => {
    setSaving(true);
    try {
      const payload: ProfileFormData = {
        name: data.name,
        username: data.username,
        email: data.email,
        colppy_user_id: data.colppy_user_id,
      };
      if (data.password) {
        payload.password = data.password;
        payload.password_confirmation = data.password_confirmation;
      }
      await authApi.updateProfile(payload);
      useAuthStore.getState().setProfile({ ...profile!, ...payload });
      toast.success('Perfil actualizado correctamente');
      setShowProfile(false);
    } catch {
      toast.error('Error al actualizar el perfil');
    } finally {
      setSaving(false);
    }
  };

  const ChevronDown = () => (
    <svg className="w-4 h-4 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );

  return (
    <>
      <nav className="bg-sidebar border-b border-white/10 shadow-lg backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-screen-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            {/* Brand */}
            <NavLink to="/" className="text-white font-bold text-lg tracking-tight font-heading hover:opacity-90 transition-opacity">
              Backoffice
            </NavLink>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-1">
              {show('company', 'list') && (
                <NavLink to="/company" className={navLinkClass}>Empresas</NavLink>
              )}
              {(show('colppy_user', 'list') || show('user', 'list')) && (
                <DropdownMenu>
                  <DropdownMenuTrigger className="px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200 flex items-center gap-1 outline-none">
                    Usuarios
                    <ChevronDown />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    {show('colppy_user', 'list') && (
                      <DropdownMenuItem asChild>
                        <NavLink to="/colppy-user" className="w-full">
                          Usuarios Colppy
                        </NavLink>
                      </DropdownMenuItem>
                    )}
                    {show('user', 'list') && (
                      <DropdownMenuItem asChild>
                        <NavLink to="/user" className="w-full">
                          Usuarios BackOffice
                        </NavLink>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <NavLink to="/reports" className={navLinkClass}>Reportes</NavLink>
              {show('company', 'strategy-pricing') && (
                <NavLink to="/pricing" className={navLinkClass}>Pricing</NavLink>
              )}
              {show('history', 'list') && (
                <NavLink to="/history" className={navLinkClass}>Historial</NavLink>
              )}
              {show('files', 'read-files') && (
                <NavLink to="/carga-archivos" className={navLinkClass}>Carga de Archivos</NavLink>
              )}
              {show('queries', 'delegation-list') && (
                <NavLink to="/consultations" className={navLinkClass}>Consultas</NavLink>
              )}
            </div>

            {/* Right side: theme toggle + account dropdown (desktop) */}
            <div className="hidden md:flex items-center gap-2">
              <ThemeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200 outline-none">
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-primary-700 flex items-center justify-center text-white text-xs font-bold font-heading ring-2 ring-primary-400/30">
                    {profile?.name?.[0]?.toUpperCase() ?? '?'}
                  </span>
                  {profile?.name ?? 'Mi cuenta'}
                  <ChevronDown />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>{profile?.email}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleEditProfile}>
                    <svg className="h-4 w-4 text-text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                    Editar Perfil
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-danger-600 focus:text-danger-600 focus:bg-danger-50">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                    </svg>
                    Cerrar Sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Mobile hamburger */}
            <div className="md:hidden flex items-center gap-2">
              <ThemeToggle />
              <button
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-200"
                onClick={() => setMobileOpen((o) => !o)}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="md:hidden border-t border-white/10 overflow-hidden"
            >
              <div className="px-4 pb-3 pt-2 space-y-1">
                {show('company', 'list') && (
                  <NavLink to="/company" className={navLinkClass} onClick={() => setMobileOpen(false)}>Empresas</NavLink>
                )}
                {show('colppy_user', 'list') && (
                  <NavLink to="/colppy-user" className={navLinkClass} onClick={() => setMobileOpen(false)}>Usuarios Colppy</NavLink>
                )}
                {show('user', 'list') && (
                  <NavLink to="/user" className={navLinkClass} onClick={() => setMobileOpen(false)}>Usuarios BackOffice</NavLink>
                )}
                <NavLink to="/reports" className={navLinkClass} onClick={() => setMobileOpen(false)}>Reportes</NavLink>
                {show('company', 'strategy-pricing') && (
                  <NavLink to="/pricing" className={navLinkClass} onClick={() => setMobileOpen(false)}>Pricing</NavLink>
                )}
                {show('history', 'list') && (
                  <NavLink to="/history" className={navLinkClass} onClick={() => setMobileOpen(false)}>Historial</NavLink>
                )}
                {show('files', 'read-files') && (
                  <NavLink to="/carga-archivos" className={navLinkClass} onClick={() => setMobileOpen(false)}>Carga de Archivos</NavLink>
                )}
                {show('queries', 'delegation-list') && (
                  <NavLink to="/consultations" className={navLinkClass} onClick={() => setMobileOpen(false)}>Consultas</NavLink>
                )}
                <div className="border-t border-white/10 pt-2 mt-2 space-y-1">
                  <button onClick={handleEditProfile} className="block w-full text-left px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200">
                    Editar Perfil
                  </button>
                  <button onClick={handleLogout} className="block w-full text-left px-3 py-2 rounded-lg text-sm text-danger-400 hover:bg-white/10 transition-all duration-200">
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Edit Profile Modal */}
      <Dialog open={showProfile} onOpenChange={setShowProfile}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Perfil</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Nombre</label>
                <Input {...register('name', { required: true })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Usuario</label>
                <Input {...register('username', { required: true })} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Email</label>
              <Input type="email" {...register('email', { required: true })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Colppy User ID</label>
              <Input type="number" {...register('colppy_user_id')} />
            </div>
            <div className="border-t border-border pt-4">
              <p className="text-xs text-text-muted mb-3">Dejá en blanco para no cambiar la contraseña</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Nueva Contraseña</label>
                  <Input type="password" {...register('password')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Confirmar</label>
                  <Input
                    type="password"
                    {...register('password_confirmation', {
                      validate: (val) =>
                        !password || val === password || 'Las contraseñas no coinciden',
                    })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowProfile(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
