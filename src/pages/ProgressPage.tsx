import { useState } from 'react';
import { Award, CheckCircle2, Download, Lock, RotateCcw, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODULES } from '../data/curriculum';
import { UserProgress } from '../types/curriculum';
import { isModuleUnlocked, isQuizPassed } from '../utils/progression';

interface ProgressPageProps {
  progress: UserProgress;
  summary: {
    totalModules: number;
    totalExercises: number;
    theoryDone: number;
    quizzesDone: number;
    passedCount: number;
    optimalCount: number;
    overallPercent: number;
    avgScore: number;
  };
  onExport: () => string;
  onImport: (raw: string) => { ok: boolean; error?: string };
  onReset: () => void;
}

export function ProgressPage({ progress, summary, onExport, onImport, onReset }: ProgressPageProps) {
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleDownload = () => {
    const blob = new Blob([onExport()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pythonstudio-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', text: 'Respaldo exportado en formato JSON.' });
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = onImport(await file.text());
    setFeedback(res.ok ? { type: 'ok', text: 'Progreso importado correctamente.' } : { type: 'err', text: res.error || 'Error al importar.' });
    e.target.value = '';
  };

  return (
    <main className="dashboard">
      <div className="dashboard-inner">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <span className="badge badge-accent">Resumen personal</span>
            <h1 style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }}>Tu progreso en Pythonstudio</h1>
            <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
              Desglose por módulo de teoría leída, quizzes conceptuales y nivel de optimalidad alcanzado.
            </p>
          </div>
          <div className="widget-row">
            <button type="button" className="btn btn-primary" onClick={handleDownload}>
              <Download size={15} /> Exportar respaldo
            </button>
            <label className="btn" style={{ cursor: 'pointer' }}>
              <Upload size={15} /> Importar JSON
              <input type="file" accept="application/json,.json" onChange={handleFile} hidden />
            </label>
          </div>
        </header>

        {feedback && (
          <div className={`diag-item ${feedback.type === 'ok' ? 'good' : 'error'}`}>{feedback.text}</div>
        )}

        <section className="hero-stats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <div className="stat-box">
            <div className="stat-value" style={{ color: 'var(--accent)' }}>{summary.overallPercent}%</div>
            <div className="stat-label">Avance total de la ruta</div>
          </div>
          <div className="stat-box">
            <div className="stat-value" style={{ color: 'var(--optimal)' }}>{summary.optimalCount}/{summary.totalExercises}</div>
            <div className="stat-label">Medallas de solución Óptima</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{summary.passedCount}/{summary.totalExercises}</div>
            <div className="stat-label">Ejercicios aprobados</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{summary.avgScore > 0 ? `${summary.avgScore}/100` : '—'}</div>
            <div className="stat-label">Promedio de optimalidad</div>
          </div>
        </section>

        <section className="widget-card">
          <div className="widget-header">
            <span className="widget-title"><Award size={16} /> Desglose por módulo</span>
          </div>
          <div className="widget-body" style={{ overflowX: 'auto' }}>
            <table className="ds-table">
              <thead>
                <tr>
                  <th>Módulo</th>
                  <th>Teoría</th>
                  <th>Quiz</th>
                  <th>Ejercicios aprobados</th>
                  <th>Soluciones Óptimas</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {MODULES.map((mod) => {
                  const unlocked = isModuleUnlocked(mod.id, progress);
                  const theory = Boolean(progress.completedTheory[mod.id]);
                  const quiz = progress.quizzes[mod.id];
                  const quizPassed = isQuizPassed(mod, progress);
                  const passed = mod.exercises.filter((e) => {
                    const st = progress.exercises[e.id]?.status;
                    return st === 'passed' || st === 'optimal';
                  }).length;
                  const optimal = mod.exercises.filter((e) => progress.exercises[e.id]?.status === 'optimal').length;
                  return (
                    <tr key={mod.id}>
                      <td><strong>{mod.number}. {mod.shortTitle}</strong></td>
                      <td>
                        {theory ? (
                          <span className="badge badge-optimal"><CheckCircle2 size={11} /> Leída</span>
                        ) : (
                          <span className="badge badge-neutral">Pendiente</span>
                        )}
                      </td>
                      <td>
                        {quizPassed ? (
                          <span className="badge badge-optimal">{quiz?.score}/{mod.quiz.length}</span>
                        ) : quiz?.completed ? (
                          <span className="badge badge-warn">{quiz.score}/{mod.quiz.length}</span>
                        ) : (
                          <span className="badge badge-neutral">Pendiente</span>
                        )}
                      </td>
                      <td>{passed} / {mod.exercises.length}</td>
                      <td>
                        <span className={`badge ${optimal === mod.exercises.length ? 'badge-optimal' : 'badge-neutral'}`}>
                          {optimal} / {mod.exercises.length}
                        </span>
                      </td>
                      <td>
                        {unlocked ? (
                          <Link to={`/modulo/${mod.id}`} className="btn btn-sm" style={{ textDecoration: 'none' }}>Abrir</Link>
                        ) : (
                          <span className="badge badge-neutral"><Lock size={11} /> Bloqueado</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          {!confirmReset ? (
            <button type="button" className="btn" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} /> Reiniciar todo el progreso local
            </button>
          ) : (
            <div className="diag-item warning" style={{ maxWidth: 480 }}>
              <div className="diag-header">¿Confirmas borrar tu progreso guardado?</div>
              <div className="widget-row" style={{ marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                    setFeedback({ type: 'ok', text: 'Progreso local reiniciado.' });
                  }}
                >
                  Sí, reiniciar
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setConfirmReset(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
