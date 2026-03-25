import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { authApi } from '../api/auth';

interface RegisterFormData {
  name: string;
  username: string;
  email: string;
  password: string;
  password_confirmation: string;
  colppy_user_id?: number;
}

const inputClass = (hasError?: boolean) =>
  `w-full px-4 py-2.5 rounded-lg border text-sm outline-none transition
   focus:ring-2 focus:ring-primary-500 focus:border-primary-500
   ${hasError ? 'border-danger-400 bg-danger-50' : 'border-border-strong bg-surface'}`;

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    setLoading(true);
    try {
      await authApi.register({
        name: data.name,
        username: data.username,
        email: data.email,
        password: data.password,
        ...(data.colppy_user_id ? { colppy_user_id: Number(data.colppy_user_id) } : {}),
      });
      toast.success(`Usuario "${data.username}" creado correctamente`);
      navigate('/login');
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 409) {
        toast.error('El usuario o email ya existe');
      } else {
        toast.error('Error al crear el usuario');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 py-10">
      <div className="w-full max-w-lg bg-surface rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <img
            src="/logo.png"
            alt="Colppy"
            className="h-12 mx-auto mb-3"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          <h1 className="text-2xl font-bold text-text-primary font-heading tracking-tight">Crear cuenta</h1>
          <p className="text-sm text-text-secondary mt-1">Backoffice — registro de nuevo usuario</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {/* Nombre + Usuario */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Nombre</label>
              <input
                type="text"
                placeholder="Juan Pérez"
                className={inputClass(!!errors.name)}
                {...register('name', { required: 'Requerido' })}
              />
              {errors.name && <p className="mt-1 text-xs text-danger-600">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Usuario</label>
              <input
                type="text"
                placeholder="jperez"
                className={inputClass(!!errors.username)}
                {...register('username', {
                  required: 'Requerido',
                  minLength: { value: 3, message: 'Mínimo 3 caracteres' },
                })}
              />
              {errors.username && <p className="mt-1 text-xs text-danger-600">{errors.username.message}</p>}
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Email</label>
            <input
              type="email"
              placeholder="juan@empresa.com"
              className={inputClass(!!errors.email)}
              {...register('email', {
                required: 'Requerido',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Email inválido' },
              })}
            />
            {errors.email && <p className="mt-1 text-xs text-danger-600">{errors.email.message}</p>}
          </div>

          {/* Contraseña + Confirmar */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Contraseña</label>
              <input
                type="password"
                placeholder="Mínimo 8 caracteres"
                className={inputClass(!!errors.password)}
                {...register('password', {
                  required: 'Requerido',
                  minLength: { value: 8, message: 'Mínimo 8 caracteres' },
                })}
              />
              {errors.password && <p className="mt-1 text-xs text-danger-600">{errors.password.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Confirmar</label>
              <input
                type="password"
                placeholder="Repetí la contraseña"
                className={inputClass(!!errors.password_confirmation)}
                {...register('password_confirmation', {
                  required: 'Requerido',
                  validate: (val) => val === password || 'Las contraseñas no coinciden',
                })}
              />
              {errors.password_confirmation && (
                <p className="mt-1 text-xs text-danger-600">{errors.password_confirmation.message}</p>
              )}
            </div>
          </div>

          {/* Colppy User ID (opcional) */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">
              Colppy User ID <span className="text-text-muted font-normal">(opcional)</span>
            </label>
            <input
              type="number"
              placeholder="ID del usuario en Colppy"
              className={inputClass(false)}
              {...register('colppy_user_id')}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400
              text-white font-semibold rounded-lg text-sm transition-colors
              flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Creando usuario...
              </>
            ) : (
              'Crear usuario'
            )}
          </button>
        </form>

        <p className="text-center text-sm text-text-secondary mt-6">
          ¿Ya tenés cuenta?{' '}
          <Link to="/login" className="text-primary-600 hover:underline font-medium">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
