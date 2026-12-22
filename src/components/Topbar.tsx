import { BarChart3, BookOpen, Home, Moon, PanelLeft, Settings, Sun, Terminal } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { EngineStatus } from '../engine/pythonEngine';

interface TopbarProps {
  engineStatus: EngineStatus;
  optimalCount: number;
  totalExercises: number;
  lastPath: string;
  resolvedTheme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  showSidebarToggle?: boolean;
  onToggleSidebar?: () => void;
}

export function Topbar({
  engineStatus,
  optimalCount,
  totalExercises,
  lastPath,
  resolvedTheme,
  onToggleTheme,
  onOpenSettings,
  showSidebarToggle,
  onToggleSidebar,
}: TopbarProps) {
  const location = useLocation();
  const inLearn = location.pathname.startsWith('/modulo/');
  const learnTarget = lastPath.startsWith('/modulo/') ? lastPath : '/modulo/m1';

  const statusText =
    engineStatus === 'ready'
      ? 'Python listo'
      : engineStatus === 'loading'
        ? 'Cargando Pyodide…'
        : engineStatus === 'error'
          ? 'Error de motor'
          : 'Inicializando';

  return (
    <header className="topbar">
      <div className="topbar-left">
        {showSidebarToggle && (
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleSidebar}
            aria-label="Mostrar u ocultar menú de módulos"
            title="Módulos"
          >
            <PanelLeft size={17} />
          </button>
        )}
        <Link to="/" className="brand" style={{ textDecoration: 'none' }}>
          <span className="brand-mark">Py</span>
          <span>Pythonstudio</span>
        </Link>
      </div>

      <nav className="nav-pills" aria-label="Navegación principal">
        <NavLink to="/" end className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`} style={{ textDecoration: 'none' }}>
          <Home size={14} /> <span>Inicio</span>
        </NavLink>
        <Link to={learnTarget} className={`nav-pill ${inLearn ? 'active' : ''}`} style={{ textDecoration: 'none' }}>
          <BookOpen size={14} /> <span>Aprender</span>
        </Link>
        <NavLink to="/playground" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`} style={{ textDecoration: 'none' }}>
          <Terminal size={14} /> <span>Playground</span>
        </NavLink>
        <NavLink to="/progreso" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`} style={{ textDecoration: 'none' }}>
          <BarChart3 size={14} /> <span>Progreso</span>
        </NavLink>
      </nav>

      <div className="topbar-right">
        <span className="progress-pill" title="Ejercicios resueltos en nivel Óptimo">
          {optimalCount}/{totalExercises} Óptimos
        </span>
        <span className={`engine-badge ${engineStatus}`} title={statusText}>
          <span className="engine-dot" />
          <span className="engine-label-text">{statusText}</span>
        </span>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={resolvedTheme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          title={resolvedTheme === 'dark' ? 'Tema claro' : 'Tema oscuro'}
        >
          {resolvedTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          aria-label="Abrir ajustes y respaldo"
          title="Ajustes y respaldo"
        >
          <Settings size={16} />
        </button>
      </div>
    </header>
  );
}
