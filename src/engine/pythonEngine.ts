import { EvaluationResult, Exercise, PlaygroundResult, SyntaxDiagnostic } from '../types/curriculum';
import { quickCheckSyntax } from './fallbackSyntax';

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'error';

interface PendingCall {
  resolve: (value: unknown) => void;
  reject: (err: Error) => void;
  timer: number;
}

type StatusListener = (status: EngineStatus, error?: string) => void;

const EXECUTION_TIMEOUT_MS = 4500;

class PythonEngine {
  private worker: Worker | null = null;
  private status: EngineStatus = 'idle';
  private errorMessage: string | undefined;
  private listeners = new Set<StatusListener>();
  private pending = new Map<number, PendingCall>();
  private nextId = 1;

  public getStatus(): { status: EngineStatus; error?: string } {
    return { status: this.status, error: this.errorMessage };
  }

  public subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status, this.errorMessage);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setStatus(status: EngineStatus, error?: string) {
    this.status = status;
    this.errorMessage = error;
    for (const listener of this.listeners) {
      listener(status, error);
    }
  }

  public init() {
    if (this.worker) return;
    this.setStatus('loading');
    const worker = new Worker(`${import.meta.env.BASE_URL}pyodide-worker.js`);
    this.worker = worker;

    worker.onmessage = (event) => {
      const data = event.data;
      if (!data) return;
      if (data.type === 'ready') {
        this.setStatus('ready');
        return;
      }
      if (data.type === 'init-error') {
        this.setStatus('error', data.error || 'No se pudo cargar Pyodide.');
        return;
      }

      const call = this.pending.get(data.id);
      if (!call) return;
      window.clearTimeout(call.timer);
      this.pending.delete(data.id);

      if (data.ok) {
        call.resolve(data.result);
      } else {
        call.reject(new Error(data.error || 'Error ejecutando Python.'));
      }
    };

    worker.onerror = (event) => {
      this.setStatus('error', event.message || 'Error en el worker de Python.');
    };

    worker.postMessage({ action: 'init' });
  }

  private restartWorker(reason: string) {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    for (const [id, call] of this.pending.entries()) {
      window.clearTimeout(call.timer);
      call.reject(new Error(reason));
      this.pending.delete(id);
    }
    this.init();
  }

  private call<T>(
    action: 'checkSyntax' | 'evaluate' | 'playground',
    payload: { code: string; spec?: unknown },
    useTimeout = true
  ): Promise<T> {
    if (!this.worker) this.init();
    const id = this.nextId++;

    return new Promise<T>((resolve, reject) => {
      const timer = useTimeout
        ? window.setTimeout(() => {
            this.pending.delete(id);
            this.restartWorker(
              'La ejecución superó el tiempo límite (4.5 s). Posible bucle infinito (while True) o algoritmo demasiado lento.'
            );
            reject(
              new Error(
                'La ejecución superó el tiempo límite (4.5 s). Posible bucle infinito o crecimiento exponencial excesivo. El motor se ha reiniciado automáticamente.'
              )
            );
          }, EXECUTION_TIMEOUT_MS)
        : 0;

      this.pending.set(id, {
        resolve: resolve as (v: unknown) => void,
        reject,
        timer,
      });
      this.worker?.postMessage({ id, action, ...payload });
    });
  }

  public async checkSyntax(code: string): Promise<{ syntaxOk: boolean; diagnostics: SyntaxDiagnostic[] }> {
    if (this.status !== 'ready') {
      const quick = quickCheckSyntax(code);
      return { syntaxOk: quick.every((d) => d.severity !== 'error'), diagnostics: quick };
    }
    try {
      return await this.call<{ syntaxOk: boolean; diagnostics: SyntaxDiagnostic[] }>(
        'checkSyntax',
        { code },
        false
      );
    } catch {
      const quick = quickCheckSyntax(code);
      return { syntaxOk: quick.every((d) => d.severity !== 'error'), diagnostics: quick };
    }
  }

  public async evaluateExercise(code: string, exercise: Exercise): Promise<EvaluationResult> {
    if (!this.worker) this.init();
    const spec = {
      entryPoint: exercise.entryPoint,
      kind: exercise.kind,
      tests: exercise.tests,
      testScript: exercise.testScript,
      optimality: exercise.optimality,
    };
    return this.call<EvaluationResult>('evaluate', { code, spec }, this.status === 'ready');
  }

  public async runPlayground(code: string): Promise<PlaygroundResult> {
    if (!this.worker) this.init();
    return this.call<PlaygroundResult>('playground', { code }, this.status === 'ready');
  }
}

export const pythonEngine = new PythonEngine();
