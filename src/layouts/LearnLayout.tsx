import { useEffect } from 'react';
import { Award, BookOpen, CheckCircle2, Circle, HelpCircle, Lock } from 'lucide-react';
import { NavLink, Outlet, useLocation, useParams } from 'react-router-dom';
import { LockedNotice } from '../components/LockedNotice';
import { getModuleById, MODULES } from '../data/curriculum';
import { UserProgress } from '../types/curriculum';
import {
  getUnlockRequirement,
  isExerciseUnlocked,
  isLearnPathUnlocked,
  isModuleUnlocked,
  isQuizPassed,
  isQuizUnlocked,
  isTheoryCompleted,
} from '../utils/progression';
import { NotFoundPage } from '../pages/NotFoundPage';

interface LearnLayoutProps {
  sidebarOpen: boolean;
  progress: UserProgress;
  onRouteVisit: (path: string) => void;
}

export function LearnLayout({ sidebarOpen, progress, onRouteVisit }: LearnLayoutProps) {
  const { moduleId } = useParams();
  const location = useLocation();
  const currentModule = getModuleById(moduleId);
  const currentUnlocked = currentModule ? isModuleUnlocked(currentModule.id, progress) : false;

  useEffect(() => {
    if (currentModule && isLearnPathUnlocked(location.pathname, progress)) {
      onRouteVisit(location.pathname);
    }
  }, [currentModule, location.pathname, onRouteVisit, progress]);

  if (!currentModule) {
    return <NotFoundPage message={`No encontramos el módulo "${moduleId}".`} />;
  }

  const moduleReq = !currentUnlocked
    ? getUnlockRequirement({ type: 'module', moduleId: currentModule.id }, progress)
    : null;

  return (
    <div className="learn-layout">
      <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`} aria-label="Navegación de módulos">
        {MODULES.map((mod) => {
          const modUnlocked = isModuleUnlocked(mod.id, progress);
          const theoryDone = isTheoryCompleted(mod.id, progress);
          const quizUnlocked = isQuizUnlocked(mod.id, progress);
          const quizPassed = isQuizPassed(mod, progress);
          const qp = progress.quizzes[mod.id];

          const modReq = !modUnlocked
            ? getUnlockRequirement({ type: 'module', moduleId: mod.id }, progress)
            : null;
          const quizReq = !quizUnlocked
            ? getUnlockRequirement({ type: 'quiz', moduleId: mod.id }, progress)
            : null;

          return (
            <div key={mod.id} className="sidebar-module">
              <div className="sidebar-module-btn" style={{ opacity: modUnlocked ? 1 : 0.6 }}>
                <span className="module-num" style={{ width: 22, height: 22, fontSize: 11 }}>{mod.number}</span>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                  {mod.shortTitle}
                </span>
                {!modUnlocked && <Lock size={12} color="var(--text-subtle)" />}
              </div>

              {modUnlocked ? (
                <NavLink
                  to={`/modulo/${mod.id}`}
                  end
                  className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                  style={{ textDecoration: 'none' }}
                >
                  <span className="sidebar-item-label">
                    <BookOpen size={13} /> Teoría
                  </span>
                  {theoryDone ? (
                    <CheckCircle2 size={13} color="var(--optimal)" />
                  ) : (
                    <Circle size={12} color="var(--text-subtle)" />
                  )}
                </NavLink>
              ) : (
                <div className="sidebar-item locked" aria-disabled="true" title={modReq?.reason}>
                  <span className="sidebar-item-label">
                    <BookOpen size={13} /> Teoría
                  </span>
                  <Lock size={12} color="var(--text-subtle)" />
                </div>
              )}

              {quizUnlocked ? (
                <NavLink
                  to={`/modulo/${mod.id}/quiz`}
                  className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                  style={{ textDecoration: 'none' }}
                >
                  <span className="sidebar-item-label">
                    <HelpCircle size={13} /> Mini-Quiz
                  </span>
                  {quizPassed ? (
                    <span className="badge badge-optimal" style={{ padding: '0 6px', fontSize: 10 }}>
                      {qp?.score}/{mod.quiz.length}
                    </span>
                  ) : qp?.completed ? (
                    <span className="badge badge-warn" style={{ padding: '0 6px', fontSize: 10 }}>
                      {qp.score}/{mod.quiz.length}
                    </span>
                  ) : (
                    <Circle size={12} color="var(--text-subtle)" />
                  )}
                </NavLink>
              ) : (
                <div className="sidebar-item locked" aria-disabled="true" title={quizReq?.reason}>
                  <span className="sidebar-item-label">
                    <HelpCircle size={13} /> Mini-Quiz
                  </span>
                  <Lock size={12} color="var(--text-subtle)" />
                </div>
              )}

              {mod.exercises.map((ex) => {
                const status = progress.exercises[ex.id]?.status ?? 'none';
                const exUnlocked = isExerciseUnlocked(mod.id, ex.id, progress);
                if (!exUnlocked) {
                  const exReq = getUnlockRequirement(
                    { type: 'exercise', moduleId: mod.id, exerciseId: ex.id },
                    progress
                  );
                  return (
                    <div
                      key={ex.id}
                      className="sidebar-item locked"
                      aria-disabled="true"
                      title={exReq.reason}
                    >
                      <span className="sidebar-item-label">
                        <Lock size={12} color="var(--text-subtle)" />
                        {ex.title}
                      </span>
                    </div>
                  );
                }
                return (
                  <NavLink
                    key={ex.id}
                    to={`/modulo/${mod.id}/ejercicio/${ex.id}`}
                    className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <span className="sidebar-item-label">
                      {status === 'optimal' ? (
                        <Award size={13} color="var(--optimal)" />
                      ) : status === 'passed' ? (
                        <CheckCircle2 size={13} color="var(--warn)" />
                      ) : (
                        <Circle size={12} color="var(--text-subtle)" />
                      )}
                      {ex.title}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </aside>

      <main style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', overflow: 'hidden' }}>
        {moduleReq ? (
          <LockedNotice
            title={`Módulo ${currentModule.number} bloqueado`}
            reason={moduleReq.reason}
            redirectTo={moduleReq.redirectTo}
          />
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
}
