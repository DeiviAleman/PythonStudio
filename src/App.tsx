import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { SettingsDialog } from './components/SettingsDialog';
import { Topbar } from './components/Topbar';
import { EngineStatus, pythonEngine } from './engine/pythonEngine';
import { useProgress } from './hooks/useProgress';
import { useTheme } from './hooks/useTheme';
import { LearnLayout } from './layouts/LearnLayout';
import { DashboardPage } from './pages/DashboardPage';
import { ExercisePage } from './pages/ExercisePage';
import { ModuleQuizPage } from './pages/ModuleQuizPage';
import { ModuleTheoryPage } from './pages/ModuleTheoryPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { ProgressPage } from './pages/ProgressPage';
import { getNextUnlockedPath, isLearnPathUnlocked } from './utils/progression';

function AppShell() {
  const location = useLocation();
  const { preference, resolvedScheme, systemScheme, setPreference, toggleTheme } = useTheme();
  const {
    progress,
    summary,
    setLastPath,
    toggleTheoryCompleted,
    saveQuizAnswer,
    resetQuiz,
    saveExerciseCode,
    recordExerciseEvaluation,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  } = useProgress();

  const [engineStatus, setEngineStatus] = useState<EngineStatus>('idle');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const unsub = pythonEngine.subscribe((status) => setEngineStatus(status));
    pythonEngine.init();
    return unsub;
  }, []);

  const inLearn = location.pathname.startsWith('/modulo/');
  const safeLearnPath = isLearnPathUnlocked(progress.lastPath, progress)
    ? progress.lastPath
    : getNextUnlockedPath(progress);

  return (
    <div className="app-shell">
      <Topbar
        engineStatus={engineStatus}
        optimalCount={summary.optimalCount}
        totalExercises={summary.totalExercises}
        lastPath={safeLearnPath}
        resolvedTheme={resolvedScheme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
        showSidebarToggle={inLearn}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />

      <div className="app-body">
        <Routes>
          <Route
            path="/"
            element={<DashboardPage progress={progress} summary={summary} />}
          />

          <Route
            path="/modulo/:moduleId"
            element={
              <LearnLayout
                sidebarOpen={sidebarOpen}
                progress={progress}
                onRouteVisit={setLastPath}
              />
            }
          >
            <Route
              index
              element={
                <ModuleTheoryPage
                  progress={progress}
                  onToggleTheory={toggleTheoryCompleted}
                />
              }
            />
            <Route
              path="quiz"
              element={
                <ModuleQuizPage
                  progress={progress}
                  onSelectAnswer={saveQuizAnswer}
                  onResetQuiz={resetQuiz}
                />
              }
            />
            <Route
              path="ejercicio/:exerciseId"
              element={
                <ExercisePage
                  progress={progress}
                  resolvedTheme={resolvedScheme}
                  onSaveCode={saveExerciseCode}
                  onRecordEvaluation={recordExerciseEvaluation}
                />
              }
            />
          </Route>

          <Route
            path="/playground"
            element={<PlaygroundPage resolvedTheme={resolvedScheme} />}
          />

          <Route
            path="/progreso"
            element={
              <ProgressPage
                progress={progress}
                summary={summary}
                onExport={exportProgressJson}
                onImport={importProgressJson}
                onReset={resetProgress}
              />
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        themePreference={preference}
        systemScheme={systemScheme}
        onChangeTheme={setPreference}
        onExport={exportProgressJson}
        onImport={importProgressJson}
        onReset={resetProgress}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppShell />
    </BrowserRouter>
  );
}
