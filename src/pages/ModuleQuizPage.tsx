import { ArrowLeft, ArrowRight, CheckCircle2, Lock, RotateCcw } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { LockedNotice } from '../components/LockedNotice';
import { getModuleById } from '../data/curriculum';
import { UserProgress } from '../types/curriculum';
import { getUnlockRequirement, isQuizPassed, isQuizUnlocked } from '../utils/progression';

interface ModuleQuizPageProps {
  progress: UserProgress;
  onSelectAnswer: (
    moduleId: string,
    questionId: string,
    optionIndex: number,
    allIds: string[],
    correctMap: Record<string, number>
  ) => void;
  onResetQuiz: (moduleId: string, total: number) => void;
}

export function ModuleQuizPage({ progress, onSelectAnswer, onResetQuiz }: ModuleQuizPageProps) {
  const { moduleId } = useParams();
  const mod = getModuleById(moduleId);

  if (!mod) return null;

  if (!isQuizUnlocked(mod.id, progress)) {
    const req = getUnlockRequirement({ type: 'quiz', moduleId: mod.id }, progress);
    return <LockedNotice title="Mini-Quiz bloqueado" reason={req.reason} redirectTo={req.redirectTo} />;
  }

  const qp = progress.quizzes[mod.id];
  const answers = qp?.answers ?? {};
  const allIds = mod.quiz.map((q) => q.id);
  const correctMap = Object.fromEntries(mod.quiz.map((q) => [q.id, q.correctIndex]));
  const passed = isQuizPassed(mod, progress);

  return (
    <div className="theory-scroll">
      <div className="theory-article">
        <nav aria-label="Ruta de navegación" style={{ fontSize: 12.5, color: 'var(--text-subtle)', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Link to="/">Inicio</Link>
          <span>/</span>
          <Link to={`/modulo/${mod.id}`}>{mod.shortTitle}</Link>
          <span>/</span>
          <span style={{ color: 'var(--text)' }}>Mini-Quiz</span>
        </nav>

        <header className="theory-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <span className="badge badge-accent">Verificación conceptual · Módulo {mod.number}</span>
            {qp && (
              <span className={`badge ${passed ? 'badge-optimal' : 'badge-warn'}`}>
                Puntuación: {qp.score} / {mod.quiz.length}
              </span>
            )}
          </div>
          <h1 className="theory-title">Mini-Quiz: {mod.shortTitle}</h1>
          <p className="theory-lead">
            Necesitas acertar el <strong>100% ({mod.quiz.length}/{mod.quiz.length})</strong> para desbloquear los ejercicios prácticos de este módulo.
          </p>
        </header>

        <div className="quiz-card">
          {mod.quiz.map((q, qIdx) => {
            const chosen = answers[q.id];
            const answered = chosen !== undefined;
            return (
              <div key={q.id} className="quiz-question">
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>
                  {qIdx + 1}. {q.prompt}
                </div>
                {q.codeSnippet && (
                  <pre className="console-box" style={{ margin: 0 }}>{q.codeSnippet}</pre>
                )}
                <div className="quiz-options">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let cls = 'quiz-option';
                    if (answered) {
                      if (isCorrect) cls += ' correct';
                      else if (isSelected) cls += ' wrong';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={cls}
                        onClick={() => onSelectAnswer(mod.id, q.id, optIdx, allIds, correctMap)}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <div className="quiz-explanation">
                    <strong>{chosen === q.correctIndex ? '¡Correcto! ' : 'Buena oportunidad para repasar: '}</strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {qp?.completed && (
            <div className={`diag-item ${passed ? 'good' : 'warning'}`}>
              <div className="diag-header">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={16} />
                  {passed
                    ? `¡Aprobado! ${qp.score}/${mod.quiz.length}. Ya puedes avanzar al Ejercicio 1.`
                    : `Obtuviste ${qp.score}/${mod.quiz.length}. Necesitas ${mod.quiz.length}/${mod.quiz.length} para desbloquear los ejercicios.`}
                </span>
                <button type="button" className="btn btn-sm" onClick={() => onResetQuiz(mod.id, mod.quiz.length)}>
                  <RotateCcw size={13} /> Reintentar
                </button>
              </div>
            </div>
          )}
        </div>

        <footer style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <Link to={`/modulo/${mod.id}`} className="btn" style={{ textDecoration: 'none' }}>
            <ArrowLeft size={15} /> Volver a la teoría
          </Link>
          {passed ? (
            <Link
              to={`/modulo/${mod.id}/ejercicio/${mod.exercises[0].id}`}
              className="btn btn-primary"
              style={{ textDecoration: 'none' }}
            >
              Practicar ejercicios <ArrowRight size={15} />
            </Link>
          ) : (
            <button type="button" className="btn" disabled>
              <Lock size={14} /> Aprueba {mod.quiz.length}/{mod.quiz.length} para avanzar
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
