import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  FlaskConical,
  Gauge,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CodeEditor } from '../components/CodeEditor';
import { LockedNotice } from '../components/LockedNotice';
import { getAdjacentExercises, getExerciseById, getModuleById, MODULES } from '../data/curriculum';
import { pythonEngine } from '../engine/pythonEngine';
import { EvaluationResult, SyntaxDiagnostic, UserProgress } from '../types/curriculum';
import {
  getUnlockRequirement,
  isExerciseCompleted,
  isExerciseUnlocked,
} from '../utils/progression';
import { NotFoundPage } from './NotFoundPage';

interface ExercisePageProps {
  progress: UserProgress;
  resolvedTheme: 'dark' | 'light';
  onSaveCode: (exerciseId: string, code: string) => void;
  onRecordEvaluation: (
    exerciseId: string,
    code: string,
    status: 'attempted' | 'passed' | 'optimal',
    score: number,
    complexity?: EvaluationResult['optimality'] extends undefined ? undefined : NonNullable<EvaluationResult['optimality']>['estimatedComplexity']
  ) => void;
}

export function ExercisePage({
  progress,
  resolvedTheme,
  onSaveCode,
  onRecordEvaluation,
}: ExercisePageProps) {
  const { moduleId, exerciseId } = useParams();
  const mod = getModuleById(moduleId);
  const exercise = getExerciseById(moduleId, exerciseId);

  const savedCode = exercise ? progress.exercises[exercise.id]?.code : undefined;
  const [code, setCode] = useState(savedCode ?? exercise?.starterCode ?? '');
  const [leftTab, setLeftTab] = useState<'desc' | 'hints' | 'solution'>('desc');
  const [diagTab, setDiagTab] = useState<'syntax' | 'tests' | 'optimality'>('syntax');
  const [diagnostics, setDiagnostics] = useState<SyntaxDiagnostic[]>([]);
  const [syntaxOk, setSyntaxOk] = useState(true);
  const [running, setRunning] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [showOptHint, setShowOptHint] = useState(false);
  const [leftWidthPct, setLeftWidthPct] = useState(43);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  // Sync code when switching exercise route
  useEffect(() => {
    if (!exercise) return;
    const stored = progress.exercises[exercise.id]?.code;
    setCode(stored ?? exercise.starterCode);
    setEvaluation(null);
    setEngineError(null);
    setDiagnostics([]);
    setSyntaxOk(true);
    setLeftTab('desc');
    setDiagTab('syntax');
    setShowOptHint(false);
    // Only reset on exercise change, not every progress update
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise?.id]);

  // Debounced live syntax validation + autosave
  useEffect(() => {
    if (!exercise) return;
    const saveTimer = window.setTimeout(() => {
      onSaveCode(exercise.id, code);
    }, 450);

    const lintTimer = window.setTimeout(async () => {
      const res = await pythonEngine.checkSyntax(code);
      setSyntaxOk(res.syntaxOk);
      setDiagnostics(res.diagnostics);
    }, 320);

    return () => {
      window.clearTimeout(saveTimer);
      window.clearTimeout(lintTimer);
    };
  }, [code, exercise, onSaveCode]);

  // Split pane resize handlers
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftWidthPct(Math.max(26, Math.min(62, pct)));
    };
    const onUp = () => { draggingRef.current = false; };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleRun = useCallback(async () => {
    if (!exercise || running) return;
    setRunning(true);
    setEngineError(null);
    try {
      const res = await pythonEngine.evaluateExercise(code, exercise);
      setEvaluation(res);
      setSyntaxOk(res.syntaxOk);
      setDiagnostics(res.diagnostics);

      if (!res.syntaxOk) {
        setDiagTab('syntax');
        onRecordEvaluation(exercise.id, code, 'attempted', 0);
      } else if (!res.allTestsPassed || res.runtimeError) {
        setDiagTab('tests');
        onRecordEvaluation(exercise.id, code, 'attempted', 0);
      } else if (res.optimality) {
        setDiagTab('optimality');
        const nextStatus = res.optimality.verdict === 'optimal' ? 'optimal' : 'passed';
        onRecordEvaluation(
          exercise.id,
          code,
          nextStatus,
          res.optimality.score,
          res.optimality.estimatedComplexity
        );
      }
    } catch (err) {
      setEngineError(err instanceof Error ? err.message : 'Error inesperado al ejecutar Python.');
      setDiagTab('tests');
    } finally {
      setRunning(false);
    }
  }, [code, exercise, running, onRecordEvaluation]);

  if (!mod || !exercise) {
    return <NotFoundPage message={`No encontramos el ejercicio "${exerciseId}".`} />;
  }

  if (!isExerciseUnlocked(mod.id, exercise.id, progress)) {
    const req = getUnlockRequirement(
      { type: 'exercise', moduleId: mod.id, exerciseId: exercise.id },
      progress
    );
    return <LockedNotice title="Ejercicio bloqueado" reason={req.reason} redirectTo={req.redirectTo} />;
  }

  const adjacent = getAdjacentExercises(mod.id, exercise.id);
  const currentStatus = progress.exercises[exercise.id]?.status ?? 'none';
  const exerciseCompleted = isExerciseCompleted(exercise.id, progress);
  const exIdxInMod = mod.exercises.findIndex((e) => e.id === exercise.id);
  const modIdx = MODULES.findIndex((m) => m.id === mod.id);
  const nextStepInRoute =
    exIdxInMod < mod.exercises.length - 1
      ? {
          path: `/modulo/${mod.id}/ejercicio/${mod.exercises[exIdxInMod + 1].id}`,
          label: 'Siguiente ejercicio',
        }
      : modIdx < MODULES.length - 1
        ? {
            path: `/modulo/${MODULES[modIdx + 1].id}`,
            label: `Ir al Módulo ${MODULES[modIdx + 1].number}`,
          }
        : {
            path: '/progreso',
            label: 'Ver mi progreso final',
          };
  const maxSteps = Math.max(1, ...(evaluation?.optimality?.scalingSamples.map((s) => s.steps) ?? [1]));

  return (
    <div className="workspace" ref={containerRef}>
      {/* Left pane: Problem statement / Hints / Optimal Solution */}
      <section className="workspace-left" style={{ width: `${leftWidthPct}%` }}>
        <div className="pane-tabs" role="tablist" aria-label="Información del ejercicio">
          <button type="button" role="tab" aria-selected={leftTab === 'desc'} className={`pane-tab ${leftTab === 'desc' ? 'active' : ''}`} onClick={() => setLeftTab('desc')}>
            Enunciado
          </button>
          <button type="button" role="tab" aria-selected={leftTab === 'hints'} className={`pane-tab ${leftTab === 'hints' ? 'active' : ''}`} onClick={() => setLeftTab('hints')}>
            <Lightbulb size={13} /> Pistas
          </button>
          <button type="button" role="tab" aria-selected={leftTab === 'solution'} className={`pane-tab ${leftTab === 'solution' ? 'active' : ''}`} onClick={() => setLeftTab('solution')}>
            <Eye size={13} /> Solución Óptima
          </button>
        </div>

        <div className="pane-scroll">
          <nav aria-label="Ruta de navegación" style={{ fontSize: 12, color: 'var(--text-subtle)', display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            <Link to="/">Inicio</Link>
            <span>/</span>
            <Link to={`/modulo/${mod.id}`}>{mod.shortTitle}</Link>
            <span>/</span>
            <span style={{ color: 'var(--text)' }}>Ejercicio {exercise.order}</span>
          </nav>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="badge badge-neutral">{exercise.difficulty}</span>
              <span className="badge badge-accent">Meta: {exercise.optimality.targetTimeComplexity} tiempo</span>
              <span className="badge badge-neutral">Espacio: {exercise.optimality.targetSpaceComplexity}</span>
              {currentStatus === 'optimal' && (
                <span className="badge badge-optimal"><Award size={12} /> Óptimo</span>
              )}
              {currentStatus === 'passed' && (
                <span className="badge badge-warn"><CheckCircle2 size={12} /> Resuelto (Mejorable)</span>
              )}
            </div>
            <h1 style={{ fontSize: 21, fontWeight: 700 }}>{exercise.title}</h1>
          </div>

          {leftTab === 'desc' && (
            <>
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.65, fontSize: 14 }}>{exercise.description}</div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <h2 style={{ fontSize: 14, fontWeight: 650 }}>Ejemplos</h2>
                {exercise.examples.map((ex, i) => (
                  <div key={i} className="test-case-row">
                    <div><strong style={{ color: 'var(--text-subtle)' }}>Entrada:</strong> {ex.input}</div>
                    <div><strong style={{ color: 'var(--optimal)' }}>Salida:</strong> {ex.output}</div>
                    {ex.explanation && (
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--text-muted)' }}>
                        {ex.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <h2 style={{ fontSize: 14, fontWeight: 650 }}>Restricciones y criterio óptimo</h2>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {exercise.constraints.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
            </>
          )}

          {leftTab === 'hints' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="callout info">
                <Lightbulb size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent)' }} />
                <div>
                  <div className="callout-title">Pista 1 — Enfoque</div>
                  <p style={{ fontSize: 13.5 }}>{exercise.hintApproach}</p>
                </div>
              </div>

              {!showOptHint ? (
                <button type="button" className="btn" onClick={() => setShowOptHint(true)}>
                  Revelar pista 2 (Cómo optimizar a {exercise.optimality.targetTimeComplexity})
                </button>
              ) : (
                <div className="callout tip">
                  <Gauge size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--optimal)' }} />
                  <div>
                    <div className="callout-title">Pista 2 — Optimización</div>
                    <p style={{ fontSize: 13.5 }}>{exercise.hintOptimization}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {leftTab === 'solution' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="compare-grid" style={{ gridTemplateColumns: '1fr' }}>
                <div className="code-block-card">
                  <div className="code-block-header">
                    <span>Solución Óptima ({exercise.optimality.targetTimeComplexity})</span>
                    <button type="button" className="btn btn-sm" onClick={() => setCode(exercise.optimalSolution)}>
                      Cargar en editor
                    </button>
                  </div>
                  <pre><code>{exercise.optimalSolution}</code></pre>
                </div>
              </div>
              <div className="callout tip">
                <Award size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--optimal)' }} />
                <div>
                  <div className="callout-title">¿Por qué es óptima?</div>
                  <p style={{ fontSize: 13.5 }}>{exercise.optimalExplanation}</p>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            {adjacent.prev ? (
              <Link
                to={`/modulo/${adjacent.prev.moduleId}/ejercicio/${adjacent.prev.exerciseId}`}
                className="btn btn-sm"
                style={{ textDecoration: 'none' }}
              >
                <ArrowLeft size={13} /> Anterior
              </Link>
            ) : <span />}
            {exerciseCompleted ? (
              <Link
                to={nextStepInRoute.path}
                className="btn btn-sm btn-optimal"
                style={{ textDecoration: 'none' }}
              >
                {nextStepInRoute.label} <ArrowRight size={13} />
              </Link>
            ) : (
              <button type="button" className="btn btn-sm" disabled title="Resuelve este ejercicio en nivel Óptimo para avanzar">
                <Lock size={12} /> Alcanza nivel Óptimo para avanzar
              </button>
            )}
          </div>
        </div>
      </section>

      <div
        className="split-handle"
        role="separator"
        aria-orientation="vertical"
        aria-label="Redimensionar paneles"
        onPointerDown={() => { draggingRef.current = true; }}
      />

      {/* Right pane: CodeMirror 6 + 3-Layer Diagnostics */}
      <section className="workspace-right">
        <div className="editor-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="badge badge-neutral" style={{ fontFamily: 'var(--font-mono)' }}>
              {exercise.entryPoint}.py
            </span>
            {syntaxOk ? (
              <span className="badge badge-optimal"><ShieldCheck size={12} /> Sintaxis OK</span>
            ) : (
              <span className="badge badge-error"><XCircle size={12} /> Error de sintaxis</span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setCode(exercise.starterCode)}
              title="Restaurar plantilla inicial"
            >
              <RotateCcw size={13} /> Restablecer
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={handleRun}
              disabled={running}
              title="Atajo: Ctrl+Enter"
            >
              <Play size={13} /> {running ? 'Evaluando…' : 'Evaluar código'}
            </button>
          </div>
        </div>

        <div className="editor-host">
          <CodeEditor
            value={code}
            onChange={setCode}
            diagnostics={diagnostics}
            theme={resolvedTheme}
            onRun={handleRun}
          />
        </div>

        <div className="diagnostics-panel">
          <div className="pane-tabs" role="tablist" aria-label="Evaluación en 3 capas">
            <button type="button" role="tab" aria-selected={diagTab === 'syntax'} className={`pane-tab ${diagTab === 'syntax' ? 'active' : ''}`} onClick={() => setDiagTab('syntax')}>
              <ShieldCheck size={13} /> 1. Sintaxis
              {!syntaxOk && <span className="badge badge-error" style={{ padding: '0 6px' }}>{diagnostics.length}</span>}
            </button>
            <button type="button" role="tab" aria-selected={diagTab === 'tests'} className={`pane-tab ${diagTab === 'tests' ? 'active' : ''}`} onClick={() => setDiagTab('tests')}>
              <FlaskConical size={13} /> 2. Pruebas y Consola
              {evaluation && (
                <span className={`badge ${evaluation.allTestsPassed ? 'badge-optimal' : 'badge-error'}`} style={{ padding: '0 6px' }}>
                  {evaluation.visibleTests.filter((t) => t.passed).length + evaluation.hiddenSummary.passed}/
                  {evaluation.visibleTests.length + evaluation.hiddenSummary.total}
                </span>
              )}
            </button>
            <button type="button" role="tab" aria-selected={diagTab === 'optimality'} className={`pane-tab ${diagTab === 'optimality' ? 'active' : ''}`} onClick={() => setDiagTab('optimality')}>
              <Gauge size={13} /> 3. Optimalidad
              {evaluation?.optimality && (
                <span className={`badge ${evaluation.optimality.verdict === 'optimal' ? 'badge-optimal' : evaluation.optimality.verdict === 'acceptable' ? 'badge-warn' : 'badge-error'}`} style={{ padding: '0 6px' }}>
                  {evaluation.optimality.score}/100
                </span>
              )}
            </button>
          </div>

          <div className="pane-scroll" style={{ padding: '14px 16px' }}>
            {diagTab === 'syntax' && (
              <>
                {syntaxOk && diagnostics.length === 0 ? (
                  <div className="diag-item good">
                    <div className="diag-header">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <CheckCircle2 size={15} /> Sintaxis Python válida
                      </span>
                    </div>
                    <p style={{ fontSize: 12.5 }}>
                      No se detectaron errores de sintaxis ni advertencias estáticas. Pulsa <strong>Evaluar código</strong> (o <code>Ctrl+Enter</code>) para ejecutar las pruebas y medir optimalidad.
                    </p>
                  </div>
                ) : (
                  diagnostics.map((d, i) => (
                    <div key={i} className={`diag-item ${d.severity === 'error' ? 'error' : 'warning'}`}>
                      <div className="diag-header">
                        <span>{d.code} · Línea {d.line}, Col {d.column}</span>
                        <span className={`badge ${d.severity === 'error' ? 'badge-error' : 'badge-warn'}`}>
                          {d.severity === 'error' ? 'Error' : 'Sugerencia'}
                        </span>
                      </div>
                      <div>{d.explanationEs}</div>
                      {d.suggestionEs && (
                        <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>💡 {d.suggestionEs}</div>
                      )}
                    </div>
                  ))
                )}
              </>
            )}

            {diagTab === 'tests' && (
              <>
                {engineError && (
                  <div className="diag-item error">
                    <div className="diag-header">Tiempo límite / Error del motor</div>
                    <div>{engineError}</div>
                  </div>
                )}

                {!evaluation && !engineError && (
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    Aún no has ejecutado las pruebas. Pulsa <strong>Evaluar código</strong> para probar tus casos visibles y ocultos.
                  </p>
                )}

                {evaluation?.runtimeError && (
                  <div className="diag-item error">
                    <div className="diag-header">
                      <span>{evaluation.runtimeError.type}{evaluation.runtimeError.line ? ` · Línea ${evaluation.runtimeError.line}` : ''}</span>
                    </div>
                    <div>{evaluation.runtimeError.explanationEs}</div>
                  </div>
                )}

                {evaluation && evaluation.visibleTests.map((t) => (
                  <div key={t.id} className={`diag-item ${t.passed ? 'pass' : 'error'}`}>
                    <div className="diag-header">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {t.passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                        {t.label}
                      </span>
                      <span className={`badge ${t.passed ? 'badge-optimal' : 'badge-error'}`}>
                        {t.passed ? 'Aprobado' : 'Falló'}
                      </span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                      <div>Entrada: {t.argsDisplay}</div>
                      <div>Esperado: {t.expectedDisplay} · Obtenido: {t.actualDisplay}</div>
                    </div>
                    {t.errorExplanationEs && <div style={{ fontSize: 12.5 }}>{t.errorExplanationEs}</div>}
                  </div>
                ))}

                {evaluation && evaluation.hiddenSummary.total > 0 && (
                  <div className={`diag-item ${evaluation.hiddenSummary.passed === evaluation.hiddenSummary.total ? 'pass' : 'warning'}`}>
                    <div className="diag-header">
                      <span>Casos borde ocultos: {evaluation.hiddenSummary.passed}/{evaluation.hiddenSummary.total} aprobados</span>
                    </div>
                    {evaluation.hiddenSummary.failedItems.length > 0 && (
                      <div style={{ fontSize: 12.5 }}>
                        Falló en: {evaluation.hiddenSummary.failedItems.map((f) => f.label).join(', ')}.
                      </div>
                    )}
                  </div>
                )}

                {evaluation?.stdout && (
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-subtle)', marginBottom: 4 }}>Salida de consola (print)</div>
                    <pre className="console-box" style={{ margin: 0 }}>{evaluation.stdout}</pre>
                  </div>
                )}
              </>
            )}

            {diagTab === 'optimality' && (
              <>
                {!evaluation?.optimality ? (
                  <div className="diag-item">
                    <div className="diag-header">Evaluación de optimalidad pendiente</div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      Primero haz que tu solución pase todos los tests (visibles y ocultos). En cuanto apruebe, aquí verás el análisis AST, estimación Big-O por escalado y puntuación de optimalidad.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className={`verdict-card ${evaluation.optimality.verdict}`}>
                      <div className="verdict-top">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 16 }}>
                            {evaluation.optimality.verdict === 'optimal' ? (
                              <Award size={19} color="var(--optimal)" />
                            ) : evaluation.optimality.verdict === 'acceptable' ? (
                              <AlertTriangle size={19} color="var(--warn)" />
                            ) : (
                              <XCircle size={19} color="var(--error)" />
                            )}
                            {evaluation.optimality.verdict === 'optimal'
                              ? '¡Solución Óptima!'
                              : evaluation.optimality.verdict === 'acceptable'
                                ? 'Aceptable (Mejorable)'
                                : 'Subóptima — Puedes optimizarla'}
                          </div>
                          <p style={{ fontSize: 13, marginTop: 4 }}>{evaluation.optimality.summary}</p>
                        </div>
                        <div className="verdict-score">{evaluation.optimality.score}/100</div>
                      </div>

                      <div className="metrics-grid">
                        <div className="metric-chip">
                          <div className="metric-chip-label">Estimada</div>
                          <div className="metric-chip-value">{evaluation.optimality.estimatedComplexity}</div>
                        </div>
                        <div className="metric-chip">
                          <div className="metric-chip-label">Objetivo</div>
                          <div className="metric-chip-value">{evaluation.optimality.targetTimeComplexity}</div>
                        </div>
                        <div className="metric-chip">
                          <div className="metric-chip-label">Anidación máx.</div>
                          <div className="metric-chip-value">{evaluation.optimality.metrics.maxLoopDepth}</div>
                        </div>
                        <div className="metric-chip">
                          <div className="metric-chip-label">Usa Hash</div>
                          <div className="metric-chip-value">{evaluation.optimality.metrics.usesHashStructure ? 'Sí' : 'No'}</div>
                        </div>
                      </div>
                    </div>

                    {evaluation.optimality.scalingSamples.length >= 2 && (
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
                          Escalado determinista de pasos (sys.settrace)
                        </div>
                        <div className="scaling-bars">
                          {evaluation.optimality.scalingSamples.map((s) => (
                            <div key={s.n} className="scaling-row">
                              <span>n={s.n}</span>
                              <div className="scaling-track">
                                <div className="scaling-fill" style={{ width: `${Math.max(4, (s.steps / maxSteps) * 100)}%` }} />
                              </div>
                              <span style={{ textAlign: 'right' }}>{s.steps.toLocaleString('es')}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {evaluation.optimality.findings.map((f, i) => (
                      <div key={i} className={`diag-item ${f.severity === 'good' ? 'good' : f.severity === 'error' ? 'error' : 'warning'}`}>
                        <div className="diag-header">
                          <span>{f.title}{f.line ? ` · Línea ${f.line}` : ''}</span>
                          {f.penalty ? <span className="badge badge-error">-{f.penalty} pts</span> : null}
                        </div>
                        <div style={{ fontSize: 12.5 }}>{f.message}</div>
                      </div>
                    ))}

                    <div className="widget-row">
                      <button type="button" className="btn btn-sm" onClick={() => setLeftTab('solution')}>
                        <Eye size={13} /> Comparar con la solución óptima explicada
                      </button>
                      {evaluation.optimality.verdict === 'optimal' && (
                        <Link to={nextStepInRoute.path} className="btn btn-sm btn-optimal" style={{ textDecoration: 'none' }}>
                          {nextStepInRoute.label} <ArrowRight size={13} />
                        </Link>
                      )}
                    </div>
                    {evaluation.optimality.verdict !== 'optimal' && (
                      <div className="diag-item warning">
                        <div className="diag-header">
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <Lock size={14} /> Optimiza esta solución a nivel Óptimo para desbloquear el siguiente nivel.
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
