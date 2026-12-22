import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage({ message }: { message?: string }) {
  return (
    <main className="dashboard" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="widget-card" style={{ maxWidth: 460, textAlign: 'center', padding: 32 }}>
        <Compass size={36} color="var(--accent)" style={{ margin: '0 auto 12px' }} />
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Página no encontrada</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
          {message ?? 'La ruta que buscaste no existe en Pythonstudio.'}
        </p>
        <Link to="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>
          <ArrowLeft size={15} /> Volver al inicio
        </Link>
      </div>
    </main>
  );
}
