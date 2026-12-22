import { ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LockedNoticeProps {
  title?: string;
  reason: string;
  redirectTo: string;
  ctaLabel?: string;
}

export function LockedNotice({
  title = 'Nivel bloqueado',
  reason,
  redirectTo,
  ctaLabel = 'Ir al nivel actual',
}: LockedNoticeProps) {
  return (
    <div className="locked-notice-wrap">
      <div className="widget-card" style={{ maxWidth: 480, width: '100%', textAlign: 'center', padding: 32 }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            background: 'var(--warn-soft)',
            color: 'var(--warn)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 14,
          }}
        >
          <Lock size={24} />
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>{title}</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 22, lineHeight: 1.6 }}>{reason}</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Link to={redirectTo} className="btn btn-primary" style={{ textDecoration: 'none' }}>
            {ctaLabel} <ArrowRight size={15} />
          </Link>
          <Link to="/" className="btn" style={{ textDecoration: 'none' }}>
            <ArrowLeft size={15} /> Inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
