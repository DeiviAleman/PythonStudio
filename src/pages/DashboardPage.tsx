import { ArrowRight, Award, BookOpen, CheckCircle2, Code2, HelpCircle, Lock, Sparkles, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODULES } from '../data/curriculum';
import { UserProgress } from '../types/curriculum';
import {
  getModuleEntryPath,
  getNextUnlockedPath,
  isExerciseUnlocked,
  isModuleCompleted,
  isModuleUnlocked,
  isQuizPassed,
  isQuizUnlocked,
  isTheoryCompleted,
} from '../utils/progression';

interface DashboardPageProps {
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
}

export function DashboardPage({ progress, summary }: DashboardPageProps) {
  const continuePath = getNextUnlockedPath(progress);

  return (
    <main className="dashboard">
      <div className="dashboard-inner">
        <section className="hero-card">
          <div>
            <div className="hero-eyebrow">
              <Sparkles size={14} /> Ruta Completa de Fundamentos · Python 3
            </div>
            <h1 className="hero-title">Domina las bases reales de programación en Pythonstudio</h1>
            <p className="hero-desc">
              Aprende teoría clara con trazas visuales, escribe código en un editor profesional con verificación de
              sintaxis en español y comprueba si tu solución es realmente <strong>óptima</strong> con análisis AST y Big-O
              100% en el navegador.
            </p>
            <div className="hero-actions">
              <Link to={continuePath} className="btn btn-primary" style={{ textDecoration: 'none' }}>
                {continuePath === '/progreso' ? 'Ver mi progreso final' : 'Continuar aprendiendo'}{' '}
                <ArrowRight size={15} />
              </Link>
              <Link to="/playground" className="btn" style={{ textDecoration: 'none' }}>
                <Terminal size={15} /> Abrir Playground Libre
              </Link>
            </div>
          </div>

          <div className="hero-stats">
            <div className="stat-box">
              <div className="stat-value" style={{ color: 'var(--accent)' }}>{summary.overallPercent}%</div>
              <div className="stat-label">Progreso global</div>
            </div>
            <div className="stat-box">
              <div className="stat-value" style={{ color: 'var(--optimal)' }}>
                {summary.optimalCount}/{summary.totalExercises}
              </div>
              <div className="stat-label">Soluciones Óptimas</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">
                {summary.theoryDone}/{summary.totalModules}
              </div>
              <div className="stat-label">Lecciones leídas</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">
                {summary.quizzesDone}/{summary.totalModules}
              </div>
              <div className="stat-label">Quizzes aprobados</div>
            </div>
          </div>
        </section>

        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 12, flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Plan de estudios ({MODULES.length} módulos · {summary.totalExercises} ejercicios)</h2>
            <span className="badge badge-warn">
              <Lock size={11} /> Progresión estricta · Completa cada nivel para avanzar
            </span>
          </div>

          <div className="modules-grid">
            {MODULES.map((mod) => {
              const unlocked = isModuleUnlocked(mod.id, progress);
              const completed = isModuleCompleted(mod, progress);
              const theoryDone = isTheoryCompleted(mod.id, progress);
              const quizUnlocked = isQuizUnlocked(mod.id, progress);
              const quizPassed = isQuizPassed(mod, progress);
              const quiz = progress.quizzes[mod.id];
              const exOptimal = mod.exercises.filter((e) => progress.exercises[e.id]?.status === 'optimal').length;
              const pct = Math.round(
                ((Number(theoryDone) + Number(quizPassed) + exOptimal) / (2 + mod.exercises.length)) * 100
              );
              const entryPath = getModuleEntryPath(mod, progress);

              return (
                <article key={mod.id} className={`module-card ${unlocked ? '' : 'locked'}`}>
                  <div className="module-card-header">
                    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <span className="module-num">{unlocked ? mod.number : <Lock size={13} />}</span>
                      <div>
                        <h3 className="module-card-title">{mod.shortTitle}</h3>
                        <span style={{ fontSize: 12, color: 'var(--text-subtle)' }}>
                          ~{mod.estimatedMinutes} min · {exOptimal}/{mod.exercises.length} óptimos
                        </span>
                      </div>
                    </div>
                    {!unlocked ? (
                      <span className="badge badge-neutral"><Lock size={11} /> Bloqueado</span>
                    ) : (
                      <span className={`badge ${completed ? 'badge-optimal' : 'badge-neutral'}`}>{pct}%</span>
                    )}
                  </div>

                  <p className="module-card-desc">{mod.description}</p>

                  <div className="progress-bar" aria-label={`Progreso del módulo ${mod.number}: ${pct}%`}>
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="module-ex-chips">
                    {unlocked ? (
                      <Link
                        to={`/modulo/${mod.id}`}
                        className={`ex-chip ${theoryDone ? 'optimal' : ''}`}
                        style={{ textDecoration: 'none' }}
                      >
                        {theoryDone ? <CheckCircle2 size={12} /> : <BookOpen size={12} />} Teoría
                      </Link>
                    ) : (
                      <span className="ex-chip locked" aria-disabled="true">
                        <Lock size={11} /> Teoría
                      </span>
                    )}

                    {quizUnlocked ? (
                      <Link
                        to={`/modulo/${mod.id}/quiz`}
                        className={`ex-chip ${quizPassed ? 'optimal' : quiz?.completed ? 'passed' : ''}`}
                        style={{ textDecoration: 'none' }}
                      >
                        <HelpCircle size={12} /> Quiz {quiz?.completed ? `(${quiz.score}/${mod.quiz.length})` : ''}
                      </Link>
                    ) : (
                      <span className="ex-chip locked" aria-disabled="true">
                        <Lock size={11} /> Quiz
                      </span>
                    )}

                    {mod.exercises.map((ex, i) => {
                      const st = progress.exercises[ex.id]?.status ?? 'none';
                      const exUnlocked = isExerciseUnlocked(mod.id, ex.id, progress);
                      if (!exUnlocked) {
                        return (
                          <span key={ex.id} className="ex-chip locked" aria-disabled="true" title={ex.title}>
                            <Lock size={11} /> Ej. {i + 1}
                          </span>
                        );
                      }
                      return (
                        <Link
                          key={ex.id}
                          to={`/modulo/${mod.id}/ejercicio/${ex.id}`}
                          className={`ex-chip ${st === 'optimal' ? 'optimal' : st === 'passed' ? 'passed' : ''}`}
                          style={{ textDecoration: 'none' }}
                          title={ex.title}
                        >
                          {st === 'optimal' ? <Award size={12} /> : <Code2 size={12} />}
                          Ej. {i + 1}
                        </Link>
                      );
                    })}
                  </div>

                  <div className="module-card-footer">
                    {!unlocked ? (
                      <button type="button" className="btn btn-sm" disabled style={{ width: '100%' }}>
                        <Lock size={13} /> Completa el módulo {mod.number - 1}
                      </button>
                    ) : (
                      <>
                        <Link to={`/modulo/${mod.id}`} className="btn btn-sm" style={{ textDecoration: 'none' }}>
                          {theoryDone ? 'Repasar teoría' : 'Leer teoría'}
                        </Link>
                        <Link
                          to={entryPath}
                          className={`btn btn-sm ${completed ? 'btn-optimal' : 'btn-primary'}`}
                          style={{ textDecoration: 'none' }}
                        >
                          {completed ? 'Módulo completado' : 'Continuar'} <ArrowRight size={13} />
                        </Link>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
