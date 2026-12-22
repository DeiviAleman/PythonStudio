import { getModuleById, MODULES } from '../data/curriculum';
import { ModuleData, UserProgress } from '../types/curriculum';

export interface UnlockRequirement {
  unlocked: boolean;
  reason: string;
  redirectTo: string;
}

export function isTheoryCompleted(moduleId: string, progress: UserProgress): boolean {
  return Boolean(progress.completedTheory[moduleId]);
}

export function isQuizPassed(mod: ModuleData, progress: UserProgress): boolean {
  const qp = progress.quizzes[mod.id];
  return Boolean(qp && qp.completed && qp.score === mod.quiz.length);
}

export function isExerciseCompleted(exerciseId: string, progress: UserProgress): boolean {
  return progress.exercises[exerciseId]?.status === 'optimal';
}

export function isModuleCompleted(mod: ModuleData, progress: UserProgress): boolean {
  return (
    isTheoryCompleted(mod.id, progress) &&
    isQuizPassed(mod, progress) &&
    mod.exercises.every((ex) => isExerciseCompleted(ex.id, progress))
  );
}

export function isModuleUnlocked(moduleId: string, progress: UserProgress): boolean {
  const idx = MODULES.findIndex((m) => m.id === moduleId);
  if (idx === -1) return false;
  if (idx === 0) return true;
  return isModuleCompleted(MODULES[idx - 1], progress);
}

export function isQuizUnlocked(moduleId: string, progress: UserProgress): boolean {
  if (!isModuleUnlocked(moduleId, progress)) return false;
  return isTheoryCompleted(moduleId, progress);
}

export function isExerciseUnlocked(moduleId: string, exerciseId: string, progress: UserProgress): boolean {
  const mod = getModuleById(moduleId);
  if (!mod) return false;
  if (!isModuleUnlocked(moduleId, progress)) return false;
  if (!isTheoryCompleted(moduleId, progress)) return false;
  if (!isQuizPassed(mod, progress)) return false;

  const idx = mod.exercises.findIndex((e) => e.id === exerciseId);
  if (idx === -1) return false;
  if (idx === 0) return true;
  return isExerciseCompleted(mod.exercises[idx - 1].id, progress);
}

export function getNextUnlockedPath(progress: UserProgress): string {
  for (const mod of MODULES) {
    if (!isTheoryCompleted(mod.id, progress)) {
      return `/modulo/${mod.id}`;
    }
    if (!isQuizPassed(mod, progress)) {
      return `/modulo/${mod.id}/quiz`;
    }
    for (const ex of mod.exercises) {
      if (!isExerciseCompleted(ex.id, progress)) {
        return `/modulo/${mod.id}/ejercicio/${ex.id}`;
      }
    }
  }
  return '/progreso';
}

export function getModuleEntryPath(mod: ModuleData, progress: UserProgress): string {
  if (!isModuleUnlocked(mod.id, progress)) {
    return getNextUnlockedPath(progress);
  }
  if (!isTheoryCompleted(mod.id, progress)) {
    return `/modulo/${mod.id}`;
  }
  if (!isQuizPassed(mod, progress)) {
    return `/modulo/${mod.id}/quiz`;
  }
  for (const ex of mod.exercises) {
    if (!isExerciseCompleted(ex.id, progress)) {
      return `/modulo/${mod.id}/ejercicio/${ex.id}`;
    }
  }
  return `/modulo/${mod.id}`;
}

export function isLearnPathUnlocked(pathname: string, progress: UserProgress): boolean {
  const clean = pathname.replace(/\/+$/, '');
  const match = clean.match(/^\/modulo\/([^/]+)(?:\/(quiz)|\/ejercicio\/([^/]+))?$/);
  if (!match) return false;
  const [, moduleId, isQuiz, exerciseId] = match;
  if (isQuiz) return isQuizUnlocked(moduleId, progress);
  if (exerciseId) return isExerciseUnlocked(moduleId, exerciseId, progress);
  return isModuleUnlocked(moduleId, progress);
}

export function getUnlockRequirement(
  target: { type: 'module' | 'quiz' | 'exercise'; moduleId: string; exerciseId?: string },
  progress: UserProgress
): UnlockRequirement {
  const idx = MODULES.findIndex((m) => m.id === target.moduleId);
  const mod = idx >= 0 ? MODULES[idx] : undefined;
  const fallback = getNextUnlockedPath(progress);

  if (!mod) {
    return {
      unlocked: false,
      reason: 'El módulo solicitado no existe.',
      redirectTo: fallback,
    };
  }

  if (idx > 0 && !isModuleCompleted(MODULES[idx - 1], progress)) {
    const prev = MODULES[idx - 1];
    return {
      unlocked: false,
      reason: `Para desbloquear el Módulo ${mod.number} (${mod.shortTitle}), primero completa el Módulo ${prev.number} (${prev.shortTitle}): teoría leída, Mini-Quiz con 100% y todos sus ejercicios en nivel Óptimo.`,
      redirectTo: getModuleEntryPath(prev, progress),
    };
  }

  if (target.type === 'module') {
    return { unlocked: true, reason: '', redirectTo: `/modulo/${mod.id}` };
  }

  if (!isTheoryCompleted(mod.id, progress)) {
    return {
      unlocked: false,
      reason: `Lee y marca como completada la teoría del Módulo ${mod.number} (${mod.shortTitle}) para desbloquear este nivel.`,
      redirectTo: `/modulo/${mod.id}`,
    };
  }

  if (target.type === 'quiz') {
    return { unlocked: true, reason: '', redirectTo: `/modulo/${mod.id}/quiz` };
  }

  if (!isQuizPassed(mod, progress)) {
    return {
      unlocked: false,
      reason: `Aprueba el Mini-Quiz del Módulo ${mod.number} (${mod.shortTitle}) con ${mod.quiz.length}/${mod.quiz.length} respuestas correctas para desbloquear los ejercicios.`,
      redirectTo: `/modulo/${mod.id}/quiz`,
    };
  }

  const exIdx = mod.exercises.findIndex((e) => e.id === target.exerciseId);
  if (exIdx > 0 && !isExerciseCompleted(mod.exercises[exIdx - 1].id, progress)) {
    const prevEx = mod.exercises[exIdx - 1];
    return {
      unlocked: false,
      reason: `Completa primero el ejercicio "${prevEx.title}" en nivel Óptimo para desbloquear el siguiente nivel.`,
      redirectTo: `/modulo/${mod.id}/ejercicio/${prevEx.id}`,
    };
  }

  return {
    unlocked: exIdx >= 0,
    reason: exIdx >= 0 ? '' : 'El ejercicio solicitado no existe.',
    redirectTo: fallback,
  };
}
