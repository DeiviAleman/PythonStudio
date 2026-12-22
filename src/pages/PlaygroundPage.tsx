import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Play, ShieldCheck, Sparkles, Terminal, XCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { CodeEditor } from '../components/CodeEditor';
import { PLAYGROUND_TEMPLATES } from '../data/curriculum';
import { pythonEngine } from '../engine/pythonEngine';
import { PlaygroundResult, SyntaxDiagnostic } from '../types/curriculum';

export function PlaygroundPage({ resolvedTheme }: { resolvedTheme: 'dark' | 'light' }) {
  const location = useLocation();
  const initialFromNav = (location.state as { initialCode?: string } | null)?.initialCode;

  const [code, setCode] = useState(initialFromNav ?? PLAYGROUND_TEMPLATES[0].code);
  const [diagnostics, setDiagnostics] = useState<SyntaxDiagnostic[]>([]);
  const [syntaxOk, setSyntaxOk] = useState(true);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PlaygroundResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialFromNav) {
      setCode(initialFromNav);
    }
  }, [initialFromNav]);

  useEffect(() => {
    const t = window.setTimeout(async () => {
      const res = await pythonEngine.checkSyntax(code);
      setSyntaxOk(res.syntaxOk);
      setDiagnostics(res.diagnostics);
    }, 300);
    return () => window.clearTimeout(t);
  }, [code]);

  const handleRun = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setError(null);
    try {
      const res = await pythonEngine.runPlayground(code);
      setResult(res);
      setSyntaxOk(res.syntaxOk);
      setDiagnostics(res.diagnostics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al ejecutar el código.');
    } finally {
      setRunning(false);
    }
  }, [code, running]);

  return (
    <main className="playground">
      <div className="editor-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: 16, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Terminal size={17} color="var(--accent)" /> Playground Libre
          </h1>
          <select
            aria-label="Cargar plantilla de ejemplo"
            defaultValue=""
            onChange={(e) => {
              const tpl = PLAYGROUND_TEMPLATES.find((t) => t.id === e.target.value);
              if (tpl) setCode(tpl.code);
            }}
            style={{
              padding: '4px 8px',
              borderRadius: 6,
              background: 'var(--surface-2)',
              border: '1px solid var(--border-strong)',
              fontSize: 12.5,
            }}
          >
            <option value="" disabled>Cargar plantilla…</option>
            {PLAYGROUND_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
          {syntaxOk ? (
            <span className="badge badge-optimal"><ShieldCheck size={12} /> Sintaxis OK</span>
          ) : (
            <span className="badge badge-error"><XCircle size={12} /> Error de sintaxis</span>
          )}
        </div>
        <button type="button" className="btn btn-sm btn-primary" onClick={handleRun} disabled={running}>
          <Play size={13} /> {running ? 'Ejecutando…' : 'Ejecutar y Analizar'}
        </button>
      </div>

      <div className="playground-split">
        <div className="playground-editor-col">
          <CodeEditor
            value={code}
            onChange={setCode}
            diagnostics={diagnostics}
            theme={resolvedTheme}
            onRun={handleRun}
            ariaLabel="Editor de Playground Python"
          />
        </div>

        <aside className="playground-side-col">
          <div className="pane-scroll">
            <h2 style={{ fontSize: 14, fontWeight: 650 }}>Salida de consola</h2>
            {error && <div className="diag-item error">{error}</div>}
            {result?.runtimeError && (
              <div className="diag-item error">
                <div className="diag-header">
                  {result.runtimeError.type}{result.runtimeError.line ? ` · Línea ${result.runtimeError.line}` : ''}
                </div>
                <div>{result.runtimeError.explanationEs}</div>
              </div>
            )}
            <pre className="console-box" style={{ margin: 0, minHeight: 84 }}>
              {result?.stdout ? result.stdout : 'Aquí aparecerá la salida de tus print(). Pulsa "Ejecutar y Analizar" (o Ctrl+Enter).'}
            </pre>

            {diagnostics.length > 0 && (
              <>
                <h2 style={{ fontSize: 14, fontWeight: 650 }}>Diagnóstico de sintaxis</h2>
                {diagnostics.map((d, i) => (
                  <div key={i} className={`diag-item ${d.severity === 'error' ? 'error' : 'warning'}`}>
                    <div className="diag-header">{d.code} · Línea {d.line}</div>
                    <div>{d.explanationEs}</div>
                    {d.suggestionEs && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>💡 {d.suggestionEs}</div>}
                  </div>
                ))}
              </>
            )}

            {result && (
              <>
                <h2 style={{ fontSize: 14, fontWeight: 650, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={15} color="var(--accent)" /> Inspección AST y calidad
                </h2>
                <div className="metrics-grid">
                  <div className="metric-chip"><div className="metric-chip-label">Líneas útiles</div><div className="metric-chip-value">{result.metrics.loc}</div></div>
                  <div className="metric-chip"><div className="metric-chip-label">Funciones</div><div className="metric-chip-value">{result.metrics.functionCount}</div></div>
                  <div className="metric-chip"><div className="metric-chip-label">Anidación bucles</div><div className="metric-chip-value">{result.metrics.maxLoopDepth}</div></div>
                  <div className="metric-chip"><div className="metric-chip-label">Ciclomática</div><div className="metric-chip-value">{result.metrics.cyclomaticComplexity}</div></div>
                </div>
                {result.findings.map((f, i) => (
                  <div key={i} className={`diag-item ${f.severity === 'good' ? 'good' : f.severity === 'error' ? 'error' : 'warning'}`}>
                    <div className="diag-header">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {f.severity === 'good' && <CheckCircle2 size={14} />}
                        {f.title}{f.line ? ` · Línea ${f.line}` : ''}
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5 }}>{f.message}</div>
                  </div>
                ))}
              </>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
