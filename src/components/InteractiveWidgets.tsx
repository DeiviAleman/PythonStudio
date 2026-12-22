import { useState } from 'react';
import { Layers, Play, RotateCcw, Sparkles } from 'lucide-react';
import { InteractiveWidgetId } from '../types/curriculum';

function MemoryMapWidget() {
  const [step, setStep] = useState(0);
  const steps = [
    {
      code: 'a = [1, 2, 3]',
      desc: 'Se crea una lista en la dirección 0xA1 y la etiqueta "a" apunta a ella.',
      refs: [
        { name: 'a', addr: '0xA1', value: '[1, 2, 3]', alias: false },
      ],
    },
    {
      code: 'b = a',
      desc: '"b" NO copia la lista: ahora "a" y "b" son alias que apuntan a la misma dirección 0xA1.',
      refs: [
        { name: 'a', addr: '0xA1', value: '[1, 2, 3]', alias: true },
        { name: 'b', addr: '0xA1', value: '[1, 2, 3]', alias: true },
      ],
    },
    {
      code: 'b.append(99)',
      desc: 'Al mutar 0xA1 mediante "b", el cambio también se refleja en "a".',
      refs: [
        { name: 'a', addr: '0xA1', value: '[1, 2, 3, 99]', alias: true },
        { name: 'b', addr: '0xA1', value: '[1, 2, 3, 99]', alias: true },
      ],
    },
    {
      code: 'c = a.copy(); c.append(7)',
      desc: 'a.copy() reserva una nueva dirección 0xB4 independiente.',
      refs: [
        { name: 'a / b', addr: '0xA1', value: '[1, 2, 3, 99]', alias: false },
        { name: 'c', addr: '0xB4', value: '[1, 2, 3, 99, 7]', alias: false },
      ],
    },
  ];
  const current = steps[step];
  return (
    <div className="widget-card">
      <div className="widget-header">
        <span className="widget-title"><Layers size={15} /> Simulador visual de memoria y referencias</span>
        <div className="widget-row">
          <button type="button" className="btn btn-sm" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>Anterior</button>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => setStep((s) => (s + 1) % steps.length)}>
            {step === steps.length - 1 ? 'Reiniciar' : 'Siguiente paso'}
          </button>
        </div>
      </div>
      <div className="widget-body">
        <div className="console-box">{`>>> ${current.code}`}</div>
        <p style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>{current.desc}</p>
        <div className="memory-grid">
          {current.refs.map((r) => (
            <div key={r.name} className={`memory-cell ${r.alias ? 'alias' : ''}`}>
              <div style={{ color: 'var(--accent)', fontWeight: 700 }}>{r.name} → {r.addr}</div>
              <div style={{ marginTop: 4 }}>{r.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TruthTableWidget() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  return (
    <div className="widget-card">
      <div className="widget-header">
        <span className="widget-title"><Sparkles size={15} /> Laboratorio de lógica booleana y De Morgan</span>
      </div>
      <div className="widget-body">
        <div className="widget-row">
          <label className="badge badge-neutral" style={{ cursor: 'pointer', padding: '6px 12px' }}>
            <input type="checkbox" checked={a} onChange={(e) => setA(e.target.checked)} style={{ marginRight: 6 }} />
            A = {a ? 'True' : 'False'}
          </label>
          <label className="badge badge-neutral" style={{ cursor: 'pointer', padding: '6px 12px' }}>
            <input type="checkbox" checked={b} onChange={(e) => setB(e.target.checked)} style={{ marginRight: 6 }} />
            B = {b ? 'True' : 'False'}
          </label>
        </div>
        <div className="metrics-grid">
          <div className="metric-chip"><div className="metric-chip-label">A and B</div><div className="metric-chip-value">{String(a && b)}</div></div>
          <div className="metric-chip"><div className="metric-chip-label">A or B</div><div className="metric-chip-value">{String(a || b)}</div></div>
          <div className="metric-chip"><div className="metric-chip-label">not (A and B)</div><div className="metric-chip-value">{String(!(a && b))}</div></div>
          <div className="metric-chip"><div className="metric-chip-label">(not A) or (not B)</div><div className="metric-chip-value">{String(!a || !b)}</div></div>
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
          Nota cómo <code>not (A and B)</code> y <code>(not A) or (not B)</code> siempre coinciden (Ley de De Morgan).
        </p>
      </div>
    </div>
  );
}

function LoopTraceWidget() {
  const nums = [10, 5, 20, 20, 8, 15];
  const [idx, setIdx] = useState(0);
  let mayor: number | null = null;
  let segundo: number | null = null;
  for (let i = 0; i <= idx; i++) {
    const x = nums[i];
    if (mayor === null || x > mayor) {
      segundo = mayor;
      mayor = x;
    } else if (x !== mayor && (segundo === null || x > segundo)) {
      segundo = x;
    }
  }
  return (
    <div className="widget-card">
      <div className="widget-header">
        <span className="widget-title"><Play size={15} /> Traza del invariante: Segundo mayor en O(n)</span>
        <div className="widget-row">
          <button type="button" className="btn btn-sm" onClick={() => setIdx(0)}><RotateCcw size={13} /></button>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => setIdx((i) => (i + 1) % nums.length)}>Avanzar i</button>
        </div>
      </div>
      <div className="widget-body">
        <div className="array-strip">
          {nums.map((v, i) => (
            <div key={i} className={`array-box ${i === idx ? 'mid' : i < idx ? 'in-range' : ''}`}>
              {v}
              <span className="idx">i={i}</span>
            </div>
          ))}
        </div>
        <div className="metrics-grid">
          <div className="metric-chip"><div className="metric-chip-label">Actual x</div><div className="metric-chip-value">{nums[idx]}</div></div>
          <div className="metric-chip"><div className="metric-chip-label">mayor</div><div className="metric-chip-value">{String(mayor)}</div></div>
          <div className="metric-chip"><div className="metric-chip-label">segundo</div><div className="metric-chip-value">{segundo === null ? 'None' : String(segundo)}</div></div>
        </div>
      </div>
    </div>
  );
}

function CallStackWidget() {
  const [n, setN] = useState(4);
  const frames = Array.from({ length: n + 1 }, (_, i) => ({
    label: `factorial(${i})`,
    detail: i === 0 ? 'Caso base → retorna 1' : `espera ${i} * factorial(${i - 1})`,
  })).reverse();
  return (
    <div className="widget-card">
      <div className="widget-header">
        <span className="widget-title"><Layers size={15} /> Pila de llamadas recursivas</span>
        <div className="widget-row">
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>n = {n}</span>
          <input type="range" min={1} max={6} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Valor de n para factorial" />
        </div>
      </div>
      <div className="widget-body">
        {frames.map((f, i) => (
          <div key={f.label} className="diag-item" style={{ borderLeft: `3px solid ${i === 0 ? 'var(--optimal)' : 'var(--accent)'}` }}>
            <div className="diag-header">
              <code>{f.label}</code>
              <span className="badge badge-neutral">{f.detail}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DsCostsWidget() {
  return (
    <div className="widget-card">
      <div className="widget-header">
        <span className="widget-title"><Layers size={15} /> Tabla comparativa de costos Big-O</span>
      </div>
      <div className="widget-body" style={{ overflowX: 'auto' }}>
        <table className="ds-table">
          <thead>
            <tr>
              <th>Operación</th>
              <th>list</th>
              <th>tuple</th>
              <th>dict</th>
              <th>set</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Acceso por índice / clave</td><td><span className="badge badge-optimal">O(1)</span></td><td><span className="badge badge-optimal">O(1)</span></td><td><span className="badge badge-optimal">O(1)*</span></td><td>—</td></tr>
            <tr><td>Búsqueda (<code>x in c</code>)</td><td><span className="badge badge-error">O(n)</span></td><td><span className="badge badge-error">O(n)</span></td><td><span className="badge badge-optimal">O(1)*</span></td><td><span className="badge badge-optimal">O(1)*</span></td></tr>
            <tr><td>Insertar al final / clave</td><td><span className="badge badge-optimal">O(1)*</span></td><td>Inmutable</td><td><span className="badge badge-optimal">O(1)*</span></td><td><span className="badge badge-optimal">O(1)*</span></td></tr>
            <tr><td>Insertar al inicio</td><td><span className="badge badge-error">O(n)</span></td><td>Inmutable</td><td>—</td><td>—</td></tr>
            <tr><td>¿Sirve como clave de dict?</td><td>No</td><td>Sí (si es inmutable)</td><td>No</td><td>No</td></tr>
          </tbody>
        </table>
        <p style={{ fontSize: 12, color: 'var(--text-subtle)' }}>* Tiempo promedio amortizado.</p>
      </div>
    </div>
  );
}

function BigOChartWidget() {
  const [n, setN] = useState(20);
  const w = 520;
  const h = 190;
  const pad = 28;
  const maxY = Math.max(10, n * n);

  const buildPath = (fn: (x: number) => number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const xVal = Math.max(1, (n * i) / 24);
      const yVal = Math.min(maxY, fn(xVal));
      const sx = pad + (i / 24) * (w - pad * 2);
      const sy = h - pad - (yVal / maxY) * (h - pad * 2);
      pts.push(`${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="widget-card">
      <div className="widget-header">
        <span className="widget-title"><Sparkles size={15} /> Curvas de crecimiento Big-O (n = {n})</span>
        <input type="range" min={8} max={64} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Tamaño de entrada n" />
      </div>
      <div className="widget-body">
        <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Gráfica de curvas Big-O">
          <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="var(--border-strong)" strokeWidth="1.5" />
          <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="var(--border-strong)" strokeWidth="1.5" />
          <path d={buildPath(() => 1)} fill="none" stroke="#10b981" strokeWidth="2.5" />
          <path d={buildPath((x) => Math.log2(x) * (n / 2))} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
          <path d={buildPath((x) => x * (n / 4))} fill="none" stroke="#818cf8" strokeWidth="2.5" />
          <path d={buildPath((x) => x * x)} fill="none" stroke="#fb7185" strokeWidth="2.5" />
        </svg>
        <div className="metrics-grid">
          <div className="metric-chip"><div className="metric-chip-label" style={{ color: '#10b981' }}>O(1)</div><div className="metric-chip-value">1 op</div></div>
          <div className="metric-chip"><div className="metric-chip-label" style={{ color: '#38bdf8' }}>O(log n)</div><div className="metric-chip-value">{Math.ceil(Math.log2(n))} ops</div></div>
          <div className="metric-chip"><div className="metric-chip-label" style={{ color: '#818cf8' }}>O(n)</div><div className="metric-chip-value">{n} ops</div></div>
          <div className="metric-chip"><div className="metric-chip-label" style={{ color: '#fb7185' }}>O(n²)</div><div className="metric-chip-value">{(n * n).toLocaleString('es')} ops</div></div>
        </div>
      </div>
    </div>
  );
}

function BinarySearchWidget() {
  const arr = [2, 5, 9, 13, 18, 24, 31, 42, 55, 67, 81];
  const [target, setTarget] = useState(42);
  const [step, setStep] = useState(0);

  const trace: { lo: number; hi: number; mid: number; found: boolean }[] = [];
  let lo = 0;
  let hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const found = arr[mid] === target;
    trace.push({ lo, hi, mid, found });
    if (found) break;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  const current = trace[Math.min(step, trace.length - 1)];

  return (
    <div className="widget-card">
      <div className="widget-header">
        <span className="widget-title"><Play size={15} /> Búsqueda Binaria paso a paso</span>
        <div className="widget-row">
          <select
            value={target}
            onChange={(e) => { setTarget(Number(e.target.value)); setStep(0); }}
            style={{ padding: '4px 8px', borderRadius: 6, background: 'var(--surface)', border: '1px solid var(--border-strong)' }}
            aria-label="Objetivo a buscar"
          >
            {arr.map((v) => <option key={v} value={v}>Buscar {v}</option>)}
            <option value={50}>Buscar 50 (ausente)</option>
          </select>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => setStep((s) => (s + 1) % trace.length)}>
            Paso {Math.min(step, trace.length - 1) + 1}/{trace.length}
          </button>
        </div>
      </div>
      <div className="widget-body">
        <div className="array-strip">
          {arr.map((v, i) => {
            const out = i < current.lo || i > current.hi;
            const cls = current.found && i === current.mid ? 'found' : i === current.mid ? 'mid' : out ? 'discarded' : 'in-range';
            return (
              <div key={i} className={`array-box ${cls}`}>
                {v}
                <span className="idx">{i === current.mid ? 'mid' : i}</span>
              </div>
            );
          })}
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          {current.found
            ? `¡Encontrado ${target} en índice ${current.mid} en solo ${Math.min(step, trace.length - 1) + 1} comparaciones!`
            : `Rango [${current.lo}, ${current.hi}], mid = ${current.mid} (valor ${arr[current.mid]}). Descartamos la mitad ${arr[current.mid] < target ? 'izquierda' : 'derecha'}.`}
        </p>
      </div>
    </div>
  );
}

function OopInspectorWidget() {
  const [datos, setDatos] = useState<number[]>([5, 3, 7]);
  const [minimos, setMinimos] = useState<number[]>([5, 3]);
  const [val, setVal] = useState(2);

  const push = () => {
    setDatos((d) => [...d, val]);
    setMinimos((m) => (m.length === 0 || val <= m[m.length - 1] ? [...m, val] : m));
  };
  const pop = () => {
    if (datos.length === 0) return;
    const removed = datos[datos.length - 1];
    setDatos((d) => d.slice(0, -1));
    if (removed === minimos[minimos.length - 1]) setMinimos((m) => m.slice(0, -1));
  };

  return (
    <div className="widget-card">
      <div className="widget-header">
        <span className="widget-title"><Layers size={15} /> Simulador interno de MinStack (O(1))</span>
        <div className="widget-row">
          <input type="number" value={val} onChange={(e) => setVal(Number(e.target.value))} style={{ width: 64, padding: '4px 6px', borderRadius: 6, background: 'var(--surface)', border: '1px solid var(--border-strong)' }} aria-label="Valor a insertar" />
          <button type="button" className="btn btn-sm btn-primary" onClick={push}>push({val})</button>
          <button type="button" className="btn btn-sm" onClick={pop} disabled={datos.length === 0}>pop()</button>
        </div>
      </div>
      <div className="widget-body">
        <div className="memory-grid">
          <div className="memory-cell">
            <div style={{ color: 'var(--accent)', fontWeight: 700 }}>self.datos</div>
            <div>[{datos.join(', ')}]</div>
          </div>
          <div className="memory-cell alias">
            <div style={{ color: 'var(--optimal)', fontWeight: 700 }}>self.minimos</div>
            <div>[{minimos.join(', ')}]</div>
          </div>
          <div className="memory-cell">
            <div style={{ color: 'var(--warn)', fontWeight: 700 }}>get_min() → O(1)</div>
            <div>{minimos.length ? minimos[minimos.length - 1] : 'IndexError (vacía)'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InterviewSimulatorWidget() {
  const scenarios = [
    {
      id: 'parens',
      title: 'Validar paréntesis "({[]})"',
      question: 'Tienes que comprobar si una expresión tiene sus aperturas y cierres anidados en orden exacto.',
      options: [
        'Pila (LIFO) + diccionario de pares → O(n)',
        'Ordenar la cadena y comparar mitades → O(n log n)',
        'Reemplazar "()", "[]", "{}" en un bucle → O(n²)',
      ],
      correct: 0,
      why: 'La pila refleja naturalmente el último símbolo abierto que debe cerrarse primero, con una única pasada O(n).',
    },
    {
      id: 'substr',
      title: 'Subcadena más larga sin repetidos',
      question: 'Dado un texto de hasta 100,000 caracteres, devuelve la longitud máxima sin letras repetidas.',
      options: [
        'Probar todos los pares (i, j) con un set nuevo → O(n²)',
        'Ventana deslizante + dict de última posición → O(n)',
        'Dividir el texto por la mitad recursivamente → O(n log n)',
      ],
      correct: 1,
      why: 'Con un diccionario de últimos índices mueves el borde izquierdo en O(1) sin retroceder nunca.',
    },
    {
      id: 'intervals',
      title: 'Fusionar intervalos desordenados',
      question: 'Recibes rangos de horarios [inicio, fin] sin orden y debes unir los que se traslapan.',
      options: [
        'Comparar cada intervalo contra todos los demás → O(n²)',
        'Ordenar por inicio y fusionar en una pasada → O(n log n)',
        'Guardar todos los números en un set gigante → O(rango)',
      ],
      correct: 1,
      why: 'Ordenar por inicio garantiza que cualquier traslape ocurra con el último intervalo añadido al resultado.',
    },
    {
      id: 'product',
      title: 'Producto excepto sí mismo (sin dividir)',
      question: 'Devuelve el producto de todos los demás elementos para cada índice, sin usar / ni //.',
      options: [
        'Multiplicar todo y dividir por nums[i] → viola la regla y falla con 0',
        'Por cada i, multiplicar con otro bucle → O(n²)',
        'Dos pasadas con prefijos (izq→der) y sufijos (der→izq) → O(n)',
      ],
      correct: 2,
      why: 'Prefijos y sufijos descomponen el producto en dos recorridos lineales y manejan ceros sin divisiones.',
    },
  ];

  const checklistItems = [
    'Pregunté por casos borde (vacío, ceros, negativos, duplicados)',
    'Expliqué primero la fuerza bruta y su complejidad Big-O',
    'Justifiqué la estructura/patrón óptimo elegido',
    'Evité mutar la entrada sin necesidad',
    'Hice prueba de escritorio antes de entregar',
  ];

  const [scIdx, setScIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const sc = scenarios[scIdx];

  return (
    <div className="widget-card">
      <div className="widget-header">
        <span className="widget-title"><Sparkles size={15} /> Simulador de entrevista técnica</span>
        <select
          value={scIdx}
          onChange={(e) => { setScIdx(Number(e.target.value)); setChosen(null); }}
          aria-label="Escenario de entrevista"
          style={{ padding: '4px 8px', borderRadius: 6, background: 'var(--surface)', border: '1px solid var(--border-strong)' }}
        >
          {scenarios.map((s, i) => (
            <option key={s.id} value={i}>{i + 1}. {s.title}</option>
          ))}
        </select>
      </div>
      <div className="widget-body">
        <p style={{ fontSize: 13.5 }}><strong>Entrevistador:</strong> {sc.question}</p>
        <div className="quiz-options">
          {sc.options.map((opt, idx) => {
            let cls = 'quiz-option';
            if (chosen !== null) {
              if (idx === sc.correct) cls += ' correct';
              else if (idx === chosen) cls += ' wrong';
            }
            return (
              <button key={opt} type="button" className={cls} onClick={() => setChosen(idx)}>
                {opt}
              </button>
            );
          })}
        </div>
        {chosen !== null && (
          <div className="quiz-explanation">
            <strong>{chosen === sc.correct ? '¡Buena respuesta! ' : 'En entrevista conviene ajustar: '}</strong>
            {sc.why}
          </div>
        )}

        <div style={{ marginTop: 6, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Checklist de entrevista ({Object.values(checked).filter(Boolean).length}/{checklistItems.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {checklistItems.map((item, idx) => (
              <label key={item} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer', color: checked[idx] ? 'var(--optimal)' : 'var(--text-muted)' }}>
                <input
                  type="checkbox"
                  checked={Boolean(checked[idx])}
                  onChange={(e) => setChecked((prev) => ({ ...prev, [idx]: e.target.checked }))}
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function InteractiveWidget({ id }: { id: InteractiveWidgetId }) {
  switch (id) {
    case 'memory-map': return <MemoryMapWidget />;
    case 'truth-table': return <TruthTableWidget />;
    case 'loop-trace': return <LoopTraceWidget />;
    case 'call-stack': return <CallStackWidget />;
    case 'ds-costs': return <DsCostsWidget />;
    case 'big-o-chart': return <BigOChartWidget />;
    case 'binary-search': return <BinarySearchWidget />;
    case 'oop-inspector': return <OopInspectorWidget />;
    case 'interview-checklist': return <InterviewSimulatorWidget />;
  }
}
