import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import Navbar from '../components/layout/Navbar';
import { PageTransition } from '../components/motion';

// Placeholder pages — will be replaced with real components as migration progresses
const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="p-6">
    <h3 className="text-xl font-bold text-text-primary font-heading tracking-tight">{title}</h3>
    <p className="text-text-muted mt-1 text-sm">En desarrollo...</p>
  </div>
);

// Protected layout: shows Navbar + renders child routes with page transitions
export function ProtectedLayout() {
  const { authenticated } = useAuthStore();
  const location = useLocation();
  if (!authenticated) return <Navigate to="/login" replace />;
  return (
    <>
      <Navbar />
      <main>
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>
    </>
  );
}

// Public layout: redirects to company if already authenticated
export function PublicLayout() {
  const { authenticated } = useAuthStore();
  if (authenticated) return <Navigate to="/company" replace />;
  return <Outlet />;
}

export const routes = [
  {
    path: '/login',
    lazy: async () => {
      const { default: Component } = await import('../components/auth/LoginModal');
      return { Component };
    },
  },
  {
    path: '/register',
    lazy: async () => {
      const { default: Component } = await import('../pages/RegisterPage');
      return { Component };
    },
  },
  {
    path: '/',
    element: <ProtectedLayout />,
    children: [
      { index: true, element: <Navigate to="/company" replace /> },
      {
        path: 'company',
        lazy: async () => {
          const { default: Component } = await import('../pages/CompanyPage');
          return { Component };
        },
      },
      {
        path: 'colppy-user',
        lazy: async () => {
          const { default: Component } = await import('../pages/ColppyUsersPage');
          return { Component };
        },
      },
      {
        path: 'user',
        lazy: async () => {
          const { default: Component } = await import('../pages/BackofficeUsersPage');
          return { Component };
        },
      },
      {
        path: 'reports',
        lazy: async () => {
          const { default: Component } = await import('../pages/ReportsPage');
          return { Component };
        },
      },
      {
        path: 'pricing',
        lazy: async () => {
          const { default: Component } = await import('../pages/PricingPage');
          return { Component };
        },
      },
      {
        path: 'pricing/revision',
        lazy: async () => {
          const { default: Component } = await import('../pages/StrategyRevisionPage');
          return { Component };
        },
      },
      {
        path: 'history',
        lazy: async () => {
          const { default: Component } = await import('../pages/HistoryPage');
          return { Component };
        },
      },
      {
        path: 'carga-archivos',
        lazy: async () => {
          const { default: Component } = await import('../pages/CargaDeArchivosPage');
          return { Component };
        },
      },
      {
        path: 'consultations',
        lazy: async () => {
          const { default: Component } = await import('../pages/ConsultationsPage');
          return { Component };
        },
      },
      {
        path: 'consultations/electronic-billing-delegation',
        lazy: async () => {
          const { default: Component } = await import('../pages/ElectronicBillingDelegationPage');
          return { Component };
        },
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
];
