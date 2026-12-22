export type ComplexityClass =
  | 'O(1)'
  | 'O(log n)'
  | 'O(n)'
  | 'O(n log n)'
  | 'O(n²)'
  | 'O(2ⁿ)';

export type OptimalityVerdict = 'optimal' | 'acceptable' | 'suboptimal';

export type DiagnosticSeverity = 'error' | 'warning' | 'info' | 'good';

export interface SyntaxDiagnostic {
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  severity: 'error' | 'warning';
  code: string;
  message: string;
  explanationEs: string;
  suggestionEs: string;
}

export interface TestCase {
  id: string;
  label: string;
  args: unknown[];
  expected: unknown;
  hidden?: boolean;
  /** Si true, compara listas sin importar orden de elementos */
  unordered?: boolean;
  /** Si true, compara listas de listas sin importar orden externo ni interno */
  unorderedGroups?: boolean;
  /** Tolerancia para floats */
  floatTolerance?: number;
}

export interface TestResult {
  id: string;
  label: string;
  hidden: boolean;
  passed: boolean;
  argsDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  errorMessage?: string;
  errorExplanationEs?: string;
}

export interface AstMetrics {
  maxLoopDepth: number;
  loopCount: number;
  hasRecursion: boolean;
  hasMemoization: boolean;
  usesSorting: boolean;
  usesHashStructure: boolean;
  linearMembershipInLoop: boolean;
  stringConcatInLoop: boolean;
  hasBinarySearch: boolean;
  usesMinMaxInLoop: boolean;
  cyclomaticComplexity: number;
  functionCount: number;
  classCount: number;
  loc: number;
}

export interface OptimalityFinding {
  line?: number;
  severity: DiagnosticSeverity;
  title: string;
  message: string;
  penalty?: number;
}

export interface ScalingSample {
  n: number;
  steps: number;
}

export interface OptimalityReport {
  verdict: OptimalityVerdict;
  score: number;
  estimatedComplexity: ComplexityClass;
  targetTimeComplexity: ComplexityClass;
  targetSpaceComplexity: ComplexityClass;
  metrics: AstMetrics;
  findings: OptimalityFinding[];
  scalingSamples: ScalingSample[];
  summary: string;
}

export interface EvaluationResult {
  syntaxOk: boolean;
  diagnostics: SyntaxDiagnostic[];
  runtimeError?: {
    type: string;
    message: string;
    line?: number;
    explanationEs: string;
  };
  stdout: string;
  allTestsPassed: boolean;
  visibleTests: TestResult[];
  hiddenSummary: {
    total: number;
    passed: number;
    failedItems: TestResult[];
  };
  optimality?: OptimalityReport;
  durationMs: number;
}

export interface PlaygroundResult {
  syntaxOk: boolean;
  diagnostics: SyntaxDiagnostic[];
  stdout: string;
  runtimeError?: {
    type: string;
    message: string;
    line?: number;
    explanationEs: string;
  };
  metrics: AstMetrics;
  findings: OptimalityFinding[];
  durationMs: number;
}

export type CustomAstCheck =
  | 'require_hash_structure'
  | 'require_binary_search'
  | 'require_loop_or_formula_o1'
  | 'no_builtin_pow_starstar'
  | 'require_value_error_guard'
  | 'no_min_builtin_in_class'
  | 'no_sorted_or_sort'
  | 'require_dict_storage'
  | 'require_two_pointers_or_hash'
  | 'no_division_operator';

export interface OptimalityConfig {
  targetTimeComplexity: ComplexityClass;
  targetSpaceComplexity: ComplexityClass;
  maxLoopDepth?: number;
  disallowSorting?: boolean;
  disallowLinearMembershipInLoop?: boolean;
  disallowStringConcatInLoop?: boolean;
  requireMemoizationIfRecursive?: boolean;
  disallowRecursion?: boolean;
  disallowLoop?: boolean;
  customChecks?: CustomAstCheck[];
  /** Código Python que define `def make_input(n): return (args_tuple)` */
  benchmarkCode?: string;
  /** Tamaños crecientes para medir escalado con sys.settrace */
  benchmarkSizes?: number[];
  /** Si se espera complejidad O(1), incluso O(n) debe marcarse subóptimo */
  strictComplexity?: boolean;
  /** Nota pedagógica sobre qué hace óptima la solución */
  criteriaSummary: string;
}

export interface Exercise {
  id: string;
  moduleId: string;
  order: number;
  title: string;
  difficulty: 'Básico' | 'Intermedio' | 'Reto';
  entryPoint: string;
  kind: 'function' | 'class';
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  starterCode: string;
  tests: TestCase[];
  /** Script Python opcional para probar clases o flujos complejos (debe definir `results`) */
  testScript?: string;
  optimality: OptimalityConfig;
  hintApproach: string;
  hintOptimization: string;
  optimalSolution: string;
  optimalExplanation: string;
}

export interface TheoryBlock {
  heading: string;
  paragraphs: string[];
  codeExample?: {
    title: string;
    code: string;
    caption?: string;
  };
  callout?: {
    type: 'tip' | 'pitfall' | 'info';
    title: string;
    text: string;
  };
}

export type InteractiveWidgetId =
  | 'memory-map'
  | 'truth-table'
  | 'loop-trace'
  | 'call-stack'
  | 'ds-costs'
  | 'big-o-chart'
  | 'binary-search'
  | 'oop-inspector'
  | 'interview-checklist';

export interface QuizQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ModuleData {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  estimatedMinutes: number;
  keyTakeaways: string[];
  theorySections: TheoryBlock[];
  widgetId: InteractiveWidgetId;
  quiz: QuizQuestion[];
  exercises: Exercise[];
}

export type ExerciseStatus = 'none' | 'attempted' | 'passed' | 'optimal';

export interface ExerciseProgress {
  status: ExerciseStatus;
  bestScore: number;
  code: string;
  lastComplexity?: ComplexityClass;
  attempts: number;
  updatedAt: string;
}

export interface QuizProgress {
  answers: Record<string, number>;
  score: number;
  total: number;
  completed: boolean;
}

export interface UserProgress {
  version: 1;
  completedTheory: Record<string, boolean>;
  quizzes: Record<string, QuizProgress>;
  exercises: Record<string, ExerciseProgress>;
  lastPath: string;
  updatedAt: string;
}
