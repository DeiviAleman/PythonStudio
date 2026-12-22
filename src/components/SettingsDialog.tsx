import { useEffect, useRef, useState } from 'react';
import { Download, Monitor, Moon, Sun, Trash2, Upload, X } from 'lucide-react';
import { ThemePreference } from '../hooks/useTheme';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  themePreference: ThemePreference;
  systemScheme: 'dark' | 'light';
  onChangeTheme: (pref: ThemePreference) => void;
  onExport: () => string;
  onImport: (raw: string) => { ok: boolean; error?: string };
  onReset: () => void;
}

export function SettingsDialog({
  open,
  onClose,
  themePreference,
  systemScheme,
  onChangeTheme,
  onExport,
  onImport,
  onReset,
}: SettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setFeedback(null);
      setConfirmReset(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => { pressedOutside = isOutside(e); };
    const onUp = (e: PointerEvent) => { if (pressedOutside && isOutside(e)) dialog.close(); };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleCloseEvent = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  const handleDownload = () => {
    const json = onExport();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pythonstudio-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', text: 'Respaldo JSON descargado correctamente.' });
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = onImport(text);
    setFeedback(
      res.ok
        ? { type: 'ok', text: 'Progreso restaurado con éxito.' }
        : { type: 'err', text: res.error || 'Archivo inválido.' }
    );
    e.target.value = '';
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="settings-dialog-title"
      onClose={handleCloseEvent}
    >
      <div className="dialog-header">
        <h1 id="settings-dialog-title" className="dialog-title">Ajustes y Respaldo</h1>
        <form method="dialog">
          <button type="submit" className="icon-btn" aria-label="Cerrar ajustes">
            <X size={18} />
          </button>
        </form>
      </div>

      <div className="dialog-body">
        <div className="dialog-section">
          <div className="dialog-section-title">Apariencia</div>
          <div className="theme-selector">
            <button
              type="button"
              className={`theme-option ${themePreference === 'dark' ? 'active' : ''}`}
              onClick={() => onChangeTheme('dark')}
            >
              <Moon size={18} />
              Oscuro
            </button>
            <button
              type="button"
              className={`theme-option ${themePreference === 'light' ? 'active' : ''}`}
              onClick={() => onChangeTheme('light')}
            >
              <Sun size={18} />
              Claro
            </button>
            <button
              type="button"
              className={`theme-option ${themePreference === 'system' ? 'active' : ''}`}
              onClick={() => onChangeTheme('system')}
            >
              <Monitor size={18} />
              Sistema ({systemScheme === 'dark' ? 'oscuro' : 'claro'})
            </button>
          </div>
        </div>

        <div className="dialog-section">
          <div className="dialog-section-title">Respaldo de progreso (localStorage)</div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Tu código, lecciones completadas, quizzes y medallas de optimalidad se guardan automáticamente en este navegador.
          </p>
          <div className="widget-row">
            <button type="button" className="btn btn-primary" onClick={handleDownload}>
              <Download size={15} /> Exportar JSON
            </button>
            <label className="btn" style={{ cursor: 'pointer' }}>
              <Upload size={15} /> Importar JSON
              <input type="file" accept="application/json,.json" onChange={handleFile} hidden />
            </label>
          </div>
          {feedback && (
            <div className={`diag-item ${feedback.type === 'ok' ? 'good' : 'error'}`}>
              {feedback.text}
            </div>
          )}
        </div>

        <div className="dialog-section">
          <div className="dialog-section-title">Zona de reinicio</div>
          {!confirmReset ? (
            <div>
              <button type="button" className="btn" onClick={() => setConfirmReset(true)}>
                <Trash2 size={15} /> Reiniciar progreso local
              </button>
            </div>
          ) : (
            <div className="diag-item warning">
              <div className="diag-header">¿Borrar todo tu progreso guardado?</div>
              <p style={{ fontSize: 12.5 }}>Esta acción limpia lecciones, quizzes y código guardado en este navegador.</p>
              <div className="widget-row" style={{ marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                    setFeedback({ type: 'ok', text: 'Progreso reiniciado.' });
                  }}
                >
                  Sí, borrar todo
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setConfirmReset(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="dialog-footer">
        <form method="dialog">
          <button type="submit" className="btn" autoFocus>Listo</button>
        </form>
      </div>
    </dialog>
  );
}
