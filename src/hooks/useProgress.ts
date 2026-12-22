import { useCallback, useMemo, useState } from 'react';
import { ALL_EXERCISES, MODULES } from '../data/curriculum';
import {
  ComplexityClass,
  ExerciseProgress,
  ExerciseStatus,
  UserProgress,
} from '../types/curriculum';

const STORAGE_KEY = 'pythonstudio:progress:v1';

function createEmptyProgress(): UserProgress {
  return {
    version: 1,
    completedTheory: {},
    quizzes: {},
    exercises: {},
    lastPath: '/modulo/m1',
    updatedAt: new Date().toISOString(),
  };
}

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    if (parsed && parsed.version === 1) {
      return {
        version: 1,
        completedTheory: parsed.completedTheory ?? {},
        quizzes: parsed.quizzes ?? {},
        exercises: parsed.exercises ?? {},
        lastPath: typeof parsed.lastPath === 'string' && parsed.lastPath.startsWith('/') ? parsed.lastPath : '/modulo/m1',
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      };
    }
  } catch {
    // ignore corrupt localStorage
  }
  return createEmptyProgress();
}

function saveProgress(next: UserProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
}

const STATUS_RANK: Record<ExerciseStatus, number> = {
  none: 0,
  attempted: 1,
  passed: 2,
  optimal: 3,
};

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  const update = useCallback((fn: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = fn(prev);
      const stamped = { ...next, updatedAt: new Date().toISOString() };
      saveProgress(stamped);
      return stamped;
    });
  }, []);

  const setLastPath = useCallback(
    (path: string) => {
      if (!path.startsWith('/modulo/') && path !== '/playground') return;
      update((prev) => {
        if (prev.lastPath === path) return prev;
        return { ...prev, lastPath: path };
      });
    },
    [update]
  );

  const toggleTheoryCompleted = useCallback(
    (moduleId: string, forceValue?: boolean) => {
      update((prev) => {
        const alreadyDone = Boolean(prev.completedTheory[moduleId]);
        const nextVal = forceValue !== undefined ? forceValue : alreadyDone ? true : true;
        return {
          ...prev,
          completedTheory: {
            ...prev.completedTheory,
            [moduleId]: nextVal,
          },
        };
      });
    },
    [update]
  );

  const saveQuizAnswer = useCallback(
    (moduleId: string, questionId: string, optionIndex: number, allQuestionIds: string[], correctMap: Record<string, number>) => {
      update((prev) => {
        const existing = prev.quizzes[moduleId] ?? {
          answers: {},
          score: 0,
          total: allQuestionIds.length,
          completed: false,
        };
        const answers = { ...existing.answers, [questionId]: optionIndex };
        let score = 0;
        for (const qid of allQuestionIds) {
          if (answers[qid] === correctMap[qid]) score += 1;
        }
        return {
          ...prev,
          quizzes: {
            ...prev.quizzes,
            [moduleId]: {
              answers,
              score,
              total: allQuestionIds.length,
              completed: allQuestionIds.every((qid) => answers[qid] !== undefined),
            },
          },
        };
      });
    },
    [update]
  );

  const resetQuiz = useCallback(
    (moduleId: string, total: number) => {
      update((prev) => ({
        ...prev,
        quizzes: {
          ...prev.quizzes,
          [moduleId]: {
            answers: {},
            score: 0,
            total,
            completed: false,
          },
        },
      }));
    },
    [update]
  );

  const saveExerciseCode = useCallback(
    (exerciseId: string, code: string) => {
      update((prev) => {
        const existing = prev.exercises[exerciseId];
        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [exerciseId]: {
              status: existing?.status ?? 'none',
              bestScore: existing?.bestScore ?? 0,
              lastComplexity: existing?.lastComplexity,
              attempts: existing?.attempts ?? 0,
              code,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [update]
  );

  const recordExerciseEvaluation = useCallback(
    (
      exerciseId: string,
      code: string,
      status: ExerciseStatus,
      score: number,
      complexity?: ComplexityClass
    ) => {
      update((prev) => {
        const existing: ExerciseProgress = prev.exercises[exerciseId] ?? {
          status: 'none',
          bestScore: 0,
          code,
          attempts: 0,
          updatedAt: new Date().toISOString(),
        };
        const nextStatus =
          STATUS_RANK[status] >= STATUS_RANK[existing.status] ? status : existing.status;
        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [exerciseId]: {
              status: nextStatus,
              bestScore: Math.max(existing.bestScore, score),
              code,
              lastComplexity: complexity ?? existing.lastComplexity,
              attempts: existing.attempts + 1,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [update]
  );

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(progress, null, 2);
  }, [progress]);

  const importProgressJson = useCallback((raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw) as Partial<UserProgress>;
      if (!parsed || parsed.version !== 1 || typeof parsed.exercises !== 'object') {
        return { ok: false, error: 'El archivo JSON no tiene el formato válido de Pythonstudio.' };
      }
      const normalized: UserProgress = {
        version: 1,
        completedTheory: parsed.completedTheory ?? {},
        quizzes: parsed.quizzes ?? {},
        exercises: parsed.exercises ?? {},
        lastPath: typeof parsed.lastPath === 'string' && parsed.lastPath.startsWith('/') ? parsed.lastPath : '/modulo/m1',
        updatedAt: new Date().toISOString(),
      };
      setProgress(normalized);
      saveProgress(normalized);
      return { ok: true };
    } catch {
      return { ok: false, error: 'No se pudo leer el JSON. Verifica que sea un respaldo válido.' };
    }
  }, []);

  const resetProgress = useCallback(() => {
    const empty = createEmptyProgress();
    setProgress(empty);
    saveProgress(empty);
  }, []);

  const summary = useMemo(() => {
    const totalModules = MODULES.length;
    const totalExercises = ALL_EXERCISES.length;
    let theoryDone = 0;
    let quizzesDone = 0;
    let optimalCount = 0;
    let passedCount = 0;
    let scoreSum = 0;
    let scoredCount = 0;

    for (const mod of MODULES) {
      if (progress.completedTheory[mod.id]) theoryDone += 1;
      const qp = progress.quizzes[mod.id];
      if (qp?.completed && qp.score === mod.quiz.length) quizzesDone += 1;
    }

    for (const ex of ALL_EXERCISES) {
      const ep = progress.exercises[ex.id];
      if (!ep) continue;
      if (ep.status === 'optimal') {
        optimalCount += 1;
        passedCount += 1;
      } else if (ep.status === 'passed') {
        passedCount += 1;
      }
      if (ep.bestScore > 0) {
        scoreSum += ep.bestScore;
        scoredCount += 1;
      }
    }

    const totalItems = totalModules * 2 + totalExercises;
    const completedItems = theoryDone + quizzesDone + optimalCount;
    const overallPercent = Math.round((completedItems / Math.max(1, totalItems)) * 100);
    const avgScore = scoredCount > 0 ? Math.round(scoreSum / scoredCount) : 0;

    return {
      totalModules,
      totalExercises,
      theoryDone,
      quizzesDone,
      passedCount,
      optimalCount,
      overallPercent,
      avgScore,
    };
  }, [progress]);

  return {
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
  };
}
