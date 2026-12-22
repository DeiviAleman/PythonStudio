import { ModuleData } from '../../types/curriculum';

export const module4: ModuleData = {
  id: 'm4',
  number: 4,
  title: 'Funciones, Scope, Descomposición y Recursión',
  shortTitle: 'Funciones y Recursión',
  description:
    'Aprende a dividir problemas complejos en funciones puras, entiende el alcance (LEGB), la pila de llamadas y cómo evitar la explosión exponencial en recursión.',
  estimatedMinutes: 35,
  widgetId: 'call-stack',
  keyTakeaways: [
    'Toda función recursiva necesita un caso base claro y un paso que acerque el problema al caso base.',
    'Sin memoización, las recursiones con llamadas repetidas (como Fibonacci) crecen en O(2ⁿ).',
    'Divide y vencerás reduce problemas a la mitad en cada paso: exponenciación rápida en O(log n).',
  ],
  theorySections: [
    {
      heading: '1. Alcance de variables (regla LEGB)',
      paragraphs: [
        'Cuando usas un nombre dentro de una función, Python lo busca en cuatro niveles: Local, Enclosing (función externa), Global y Built-in. Mantener funciones puras (que dependen solo de sus parámetros y devuelven un valor sin efectos secundarios) hace tu código fácil de probar y optimizar.',
      ],
      codeExample: {
        title: 'Función pura con parámetros seguros',
        code: `def agregar_etiqueta(lista, etiqueta):
    # Mejor devolver una copia o crear si es None
    nueva = list(lista)
    nueva.append(etiqueta)
    return nueva

# ¡Evita def f(items=[]): porque la lista se comparte entre llamadas!`,
      },
      callout: {
        type: 'pitfall',
        title: 'Error común: argumentos mutables por defecto',
        text: 'Python evalúa los valores por defecto una sola vez al definir la función. Si escribes `def f(x=[]):`, todas las llamadas compartirán esa misma lista.',
      },
    },
    {
      heading: '2. Recursión y la pila de llamadas',
      paragraphs: [
        'Cada llamada recursiva añade un marco (frame) en la pila de llamadas con sus propias variables locales. Si no hay caso base, la pila se desborda (`RecursionError`). Si el mismo subproblema se resuelve muchas veces, guarda sus resultados en un diccionario o usa `@lru_cache` (memoización).',
      ],
      codeExample: {
        title: 'Fibonacci exponencial vs lineal',
        code: `# O(2^n) - ¡Muy lento para n=35!
def fib_lento(n):
    if n <= 1:
        return n
    return fib_lento(n - 1) + fib_lento(n - 2)

# O(n) tiempo, O(1) espacio - instantáneo incluso para n=1000
def fib_iterativo(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a`,
      },
    },
  ],
  quiz: [
    {
      id: 'm4-q1',
      prompt: '¿Qué ocurre si una función recursiva olvida el caso base?',
      options: [
        'Python detiene la función tras 10 iteraciones y devuelve None',
        'Se produce un RecursionError al agotar la pila de llamadas',
        'Se convierte automáticamente en un bucle while',
        'El resultado siempre es 0',
      ],
      correctIndex: 1,
      explanation: 'Cada llamada ocupa un marco en la pila; sin caso base, alcanza el límite máximo de recursión y lanza `RecursionError`.',
    },
    {
      id: 'm4-q2',
      prompt: '¿Por qué `fib_lento(40)` tarda muchísimo más que `fib_iterativo(40)`?',
      options: [
        'Porque las funciones recursivas usan floats',
        'Porque recalcula millones de veces los mismos subproblemas en O(2ⁿ)',
        'Porque Python no permite sumar retornos de funciones',
        'Porque usa un set internamente',
      ],
      correctIndex: 1,
      explanation: 'El árbol de llamadas de Fibonacci ingenuo repite ramas completas exponencialmente. Memoización o iteración lo reducen a O(n).',
    },
    {
      id: 'm4-q3',
      prompt: '¿Cuál es la forma correcta de usar una lista opcional como parámetro por defecto?',
      options: ['def f(items=[]):', 'def f(items=None): y luego if items is None: items = []', 'def f(items=list()):', 'def f(*items=[]):'],
      correctIndex: 1,
      explanation: '`None` es inmutable; crear la lista nueva dentro de la función garantiza que cada llamada tenga su propia instancia.',
    },
  ],
  exercises: [
    {
      id: 'm4-e1',
      moduleId: 'm4',
      order: 1,
      title: 'Palíndromo limpio',
      difficulty: 'Básico',
      entryPoint: 'es_palindromo',
      kind: 'function',
      description:
        'Determina si una cadena `texto` es palíndromo ignorando mayúsculas/minúsculas y cualquier carácter que no sea alfanumérico (espacios, signos de puntuación, etc.).\n\n**Bonus de eficiencia:** usar dos punteros evita crear copias invertidas y logra espacio O(1).',
      examples: [
        { input: 'es_palindromo("Anita lava la tina")', output: 'True' },
        { input: 'es_palindromo("A man, a plan, a canal: Panama")', output: 'True' },
        { input: 'es_palindromo("Python")', output: 'False' },
      ],
      constraints: ['0 ≤ len(texto) ≤ 10⁵', 'Objetivo: O(n) tiempo'],
      starterCode: `def es_palindromo(texto):
    """Retorna True si texto es palíndromo ignorando no alfanuméricos y caso."""
    pass
`,
      tests: [
        { id: 't1', label: 'Frase clásica', args: ['Anita lava la tina'], expected: true },
        { id: 't2', label: 'Con puntuación', args: ['A man, a plan, a canal: Panama'], expected: true },
        { id: 't3', label: 'No palíndromo', args: ['Python'], expected: false },
        { id: 't4', label: 'Cadena vacía', args: [''], expected: true, hidden: true },
        { id: 't5', label: 'Solo símbolos', args: ['!!!'], expected: true, hidden: true },
        { id: 't6', label: 'Con números', args: ['1a2b2a1'], expected: true, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(1)',
        maxLoopDepth: 1,
        benchmarkCode: `def make_input(n):\n    half = "a" * n\n    return (half + "b" + half,)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Comparación lineal O(n) con dos punteros (espacio O(1)).',
      },
      hintApproach: 'Usa índices `izq = 0` y `der = len(texto) - 1`. Avanza cada puntero mientras no apunte a `ch.isalnum()`.',
      hintOptimization: 'Compara `texto[izq].lower()` con `texto[der].lower()`. En la primera diferencia retorna `False` sin recorrer el resto.',
      optimalSolution: `def es_palindromo(texto):
    """Retorna True si texto es palíndromo ignorando no alfanuméricos y caso."""
    izq, der = 0, len(texto) - 1
    while izq < der:
        while izq < der and not texto[izq].isalnum():
            izq += 1
        while izq < der and not texto[der].isalnum():
            der -= 1
        if texto[izq].lower() != texto[der].lower():
            return False
        izq += 1
        der -= 1
    return True
`,
      optimalExplanation:
        'Dos punteros recorren el texto a lo sumo una vez (O(n)) y no asignan cadenas adicionales (espacio O(1)), a diferencia de filtrar y duplicar el string.',
    },
    {
      id: 'm4-e2',
      moduleId: 'm4',
      order: 2,
      title: 'Potencia rápida (Divide y Vencerás)',
      difficulty: 'Reto',
      entryPoint: 'potencia_rapida',
      kind: 'function',
      description:
        'Implementa `potencia_rapida(base, exp)` para calcular `base` elevado a `exp` (entero ≥ 0) en tiempo **O(log n)** usando exponenciación binaria.\n\n**Regla del reto:** no uses `**` ni `pow()`, ni un bucle de `exp` multiplicaciones.',
      examples: [
        { input: 'potencia_rapida(2, 10)', output: '1024' },
        { input: 'potencia_rapida(3, 5)', output: '243' },
        { input: 'potencia_rapida(7, 0)', output: '1' },
      ],
      constraints: ['exp ≥ 0', 'Objetivo: O(log n) tiempo'],
      starterCode: `def potencia_rapida(base, exp):
    """Calcula base^exp en O(log exp) sin usar ** ni pow()."""
    pass
`,
      tests: [
        { id: 't1', label: '2^10', args: [2, 10], expected: 1024 },
        { id: 't2', label: '3^5', args: [3, 5], expected: 243 },
        { id: 't3', label: 'Exponente 0', args: [7, 0], expected: 1 },
        { id: 't4', label: 'Base negativa impar', args: [-2, 3], expected: -8, hidden: true },
        { id: 't5', label: '2^20', args: [2, 20], expected: 1048576, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(log n)',
        targetSpaceComplexity: 'O(1)',
        customChecks: ['no_builtin_pow_starstar'],
        benchmarkCode: `def make_input(n):\n    return (2, n)`,
        benchmarkSizes: [8, 64, 512, 4096],
        criteriaSummary: 'Divide el exponente entre 2 en cada paso: O(log exp).',
      },
      hintApproach: 'Si `exp` es par, `base^exp = (base*base)^(exp // 2)`. Si es impar, multiplica el resultado acumulado por `base`.',
      hintOptimization: 'En versión iterativa: mientras `exp > 0`, si `exp % 2 == 1` haz `resultado *= base`; luego `base *= base` y `exp //= 2`.',
      optimalSolution: `def potencia_rapida(base, exp):
    """Calcula base^exp en O(log exp) sin usar ** ni pow()."""
    resultado = 1
    actual = base
    n = exp
    while n > 0:
        if n % 2 == 1:
            resultado *= actual
        actual *= actual
        n //= 2
    return resultado
`,
      optimalExplanation:
        'Cada vuelta divide `n` a la mitad: para `exp = 1,000,000` solo realiza unas 20 iteraciones (O(log n)) en lugar de un millón.',
    },
    {
      id: 'm4-e3',
      moduleId: 'm4',
      order: 3,
      title: 'Fibonacci eficiente',
      difficulty: 'Intermedio',
      entryPoint: 'fibonacci',
      kind: 'function',
      description:
        'Calcula el `n`-ésimo número de Fibonacci (`fibonacci(0) = 0`, `fibonacci(1) = 1`, `fibonacci(2) = 1`, `fibonacci(6) = 8`).\n\n**Reto:** una recursión ingenua `fib(n-1) + fib(n-2)` tarda O(2ⁿ) y se considera subóptima. Resuélvelo en O(n) usando enfoque iterativo o recursión con memoización.',
      examples: [
        { input: 'fibonacci(0)', output: '0' },
        { input: 'fibonacci(6)', output: '8' },
        { input: 'fibonacci(10)', output: '55' },
      ],
      constraints: ['0 ≤ n ≤ 1000', 'Objetivo: O(n) tiempo'],
      starterCode: `def fibonacci(n):
    """Retorna el n-ésimo número de Fibonacci en O(n)."""
    pass
`,
      tests: [
        { id: 't1', label: 'n = 0', args: [0], expected: 0 },
        { id: 't2', label: 'n = 6', args: [6], expected: 8 },
        { id: 't3', label: 'n = 10', args: [10], expected: 55 },
        { id: 't4', label: 'n = 1', args: [1], expected: 1, hidden: true },
        { id: 't5', label: 'n = 28 (detecta O(2ⁿ))', args: [28], expected: 317811, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(1)',
        requireMemoizationIfRecursive: true,
        benchmarkCode: `def make_input(n):\n    return (n,)`,
        benchmarkSizes: [8, 16, 24],
        criteriaSummary: 'Iterativo O(n) tiempo / O(1) espacio (o recursión memoizada O(n)).',
      },
      hintApproach: 'Solo necesitas recordar los dos términos anteriores: `a` y `b`.',
      hintOptimization: 'Usa `a, b = b, a + b` en un bucle de `n` pasos para evitar por completo la pila de recursión.',
      optimalSolution: `def fibonacci(n):
    """Retorna el n-ésimo número de Fibonacci en O(n)."""
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
`,
      optimalExplanation:
        'La solución iterativa pasa de O(2ⁿ) a O(n) en tiempo y además solo usa dos variables enteras: O(1) en espacio.',
    },
  ],
};
