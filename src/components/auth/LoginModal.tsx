import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/auth';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import type { LoginCredentials } from '../../types/auth';

export default function LoginModal() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setAuth, setToken } = useAuthStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>();

  const onSubmit = async (data: LoginCredentials) => {
    setLoading(true);
    setError(null);

    try {
      const { data: loginData } = await authApi.login(data);

      // Store token first so the Axios interceptor can attach it to subsequent requests
      setToken(loginData.access_token, loginData.expires_at, 'produccion');

      const [profileRes, permissionsRes] = await Promise.all([
        authApi.getProfile(),
        authApi.getPermissions(),
      ]);

      setAuth({
        token: loginData.access_token,
        refreshToken: loginData.refresh_token,
        expiresAt: loginData.expires_at,
        env: 'produccion',
        profile: profileRes.data,
        permissions: permissionsRes.data,
      });

      toast.success(`Bienvenido, ${profileRes.data.name}`);

      const isAdmin = permissionsRes.data['colppy-user']?.includes('list');
      navigate(isAdmin ? '/colppy-user' : '/company');
    } catch {
      setError('Credenciales no reconocidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e1533] via-[#2d2048] to-primary-900 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="relative w-full max-w-md"
      >
        <div className="bg-surface rounded-2xl shadow-2xl p-8 border border-white/10 backdrop-blur-sm">
          {/* Logo / título */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="text-center mb-8"
          >
            <img
              src="/logo.png"
              alt="Colppy"
              className="h-12 mx-auto mb-3"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <h1 className="text-2xl font-bold text-text-primary font-heading tracking-tight">Backoffice</h1>
            <p className="text-text-muted text-sm mt-1">Ingresá a tu cuenta para continuar</p>
          </motion.div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="flex items-center gap-2 bg-danger-50 border border-danger-200 text-danger-700 text-sm rounded-lg px-4 py-3 overflow-hidden"
              >
                <span className="flex-1">{error}</span>
                <button
                  onClick={() => setError(null)}
                  className="text-danger-400 hover:text-danger-600 leading-none transition-colors"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {/* Usuario */}
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Usuario
              </label>
              <Input
                type="text"
                placeholder="Ingresá tu usuario"
                className={errors.username ? 'border-danger-400 bg-danger-50 focus-visible:ring-danger-500' : ''}
                {...register('username', { required: 'El usuario es requerido' })}
              />
              <AnimatePresence>
                {errors.username && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="mt-1.5 text-xs text-danger-600"
                  >
                    {errors.username.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Contraseña */}
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
            >
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Contraseña
              </label>
              <Input
                type="password"
                placeholder="Ingresá tu contraseña"
                className={errors.password ? 'border-danger-400 bg-danger-50 focus-visible:ring-danger-500' : ''}
                {...register('password', { required: 'La contraseña es requerida' })}
              />
              <AnimatePresence>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="mt-1.5 text-xs text-danger-600"
                  >
                    {errors.password.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Submit */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 text-sm font-semibold"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Ingresando...
                  </>
                ) : (
                  'Ingresar'
                )}
              </Button>
            </motion.div>
          </form>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="text-center text-sm text-text-muted mt-6"
          >
            ¿No tenés cuenta?{' '}
            <Link to="/register" className="text-primary-500 hover:text-primary-400 font-medium transition-colors">
              Crear usuario
            </Link>
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
}
