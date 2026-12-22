import { AlertTriangle, ArrowRight, CheckCircle2, HelpCircle, Info, Lightbulb, Lock, Terminal } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { InteractiveWidget } from '../components/InteractiveWidgets';
import { getModuleById } from '../data/curriculum';
import { UserProgress } from '../types/curriculum';
import { isExerciseUnlocked } from '../utils/progression';

interface ModuleTheoryPageProps {
  progress: UserProgress;
  onToggleTheory: (moduleId: string, forceValue?: boolean) => void;
}

export function ModuleTheoryPage({ progress, onToggleTheory }: ModuleTheoryPageProps) {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const mod = getModuleById(moduleId);

  if (!mod) return null;

  const isCompleted = Boolean(progress.completedTheory[mod.id]);
  const firstExUnlocked = isExerciseUnlocked(mod.id, mod.exercises[0].id, progress);

  return (
    <div className="theory-scroll">
      <article className="theory-article">
        <nav aria-label="Ruta de navegación" style={{ fontSize: 12.5, color: 'var(--text-subtle)', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Link to="/">Inicio</Link>
          <span>/</span>
          <span>Módulo {mod.number}: {mod.shortTitle}</span>
          <span>/</span>
          <span style={{ color: 'var(--text)' }}>Teoría</span>
        </nav>

        <header className="theory-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-accent">Módulo {mod.number}</span>
            <span className="badge badge-neutral">Lectura ~{mod.estimatedMinutes} min</span>
            {isCompleted && <span className="badge badge-optimal"><CheckCircle2 size={12} /> Teoría completada</span>}
          </div>
          <h1 className="theory-title">{mod.title}</h1>
          <p className="theory-lead">{mod.description}</p>
        </header>

        <section className="callout info">
          <Info size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent)' }} />
          <div>
            <div className="callout-title">Ideas clave que dominarás</div>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {mod.keyTakeaways.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {mod.theorySections.map((sec) => (
          <section key={sec.heading} className="theory-section">
            <h2>{sec.heading}</h2>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}

            {sec.codeExample && (
              <div className="code-block-card">
                <div className="code-block-header">
                  <span>{sec.codeExample.title}</span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => navigate('/playground', { state: { initialCode: sec.codeExample?.code } })}
                  >
                    <Terminal size={13} /> Probar en Playground
                  </button>
                </div>
                <pre><code>{sec.codeExample.code}</code></pre>
                {sec.codeExample.caption && (
                  <div style={{ padding: '8px 14px', fontSize: 12.5, color: 'var(--text-muted)', borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
                    {sec.codeExample.caption}
                  </div>
                )}
              </div>
            )}

            {sec.callout && (
              <div className={`callout ${sec.callout.type}`}>
                {sec.callout.type === 'tip' ? (
                  <Lightbulb size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--optimal)' }} />
                ) : sec.callout.type === 'pitfall' ? (
                  <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--warn)' }} />
                ) : (
                  <Info size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent)' }} />
                )}
                <div>
                  <div className="callout-title">{sec.callout.title}</div>
                  <p style={{ fontSize: 13.5 }}>{sec.callout.text}</p>
                </div>
              </div>
            )}
          </section>
        ))}

        <section className="theory-section">
          <h2>Explora de forma interactiva</h2>
          <InteractiveWidget id={mod.widgetId} />
        </section>

        <footer
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            paddingTop: 18,
            borderTop: '1px solid var(--border)',
          }}
        >
          {isCompleted ? (
            <span className="badge badge-optimal" style={{ padding: '7px 12px', fontSize: 13 }}>
              <CheckCircle2 size={15} /> Teoría completada
            </span>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onToggleTheory(mod.id, true)}
            >
              <CheckCircle2 size={15} /> Marcar teoría como leída y desbloquear Quiz
            </button>
          )}

          <div className="widget-row">
            {isCompleted ? (
              <Link to={`/modulo/${mod.id}/quiz`} className="btn btn-primary" style={{ textDecoration: 'none' }}>
                <HelpCircle size={15} /> Ir al Mini-Quiz
              </Link>
            ) : (
              <button type="button" className="btn" disabled>
                <Lock size={14} /> Lee la teoría para desbloquear el Quiz
              </button>
            )}

            {firstExUnlocked && (
              <Link
                to={`/modulo/${mod.id}/ejercicio/${mod.exercises[0].id}`}
                className="btn"
                style={{ textDecoration: 'none' }}
              >
                Ir al primer ejercicio <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}
