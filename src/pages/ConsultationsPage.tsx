import { Link } from 'react-router-dom';

export default function ConsultationsPage() {
  return (
    <div className="container mx-auto px-4 mt-6">
      <h3 className="text-xl font-semibold text-text-primary font-heading tracking-tight mb-4">Consultas</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface rounded-xl border border-border-strong shadow-sm p-5">
          <h5 className="text-base font-semibold text-text-primary font-heading tracking-tight mb-1 border-b border-border pb-2">
            Facturación
          </h5>
          <p className="text-sm text-text-secondary mt-3 mb-6">
            Consultá los procesos de delegación de factura electrónica de los clientes en Colppy.
          </p>
          <Link
            to="/consultations/electronic-billing-delegation"
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            Ingresar →
          </Link>
        </div>
      </div>
    </div>
  );
}
