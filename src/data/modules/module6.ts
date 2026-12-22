import { ModuleData } from '../../types/curriculum';

export const module6: ModuleData = {
  id: 'm6',
  number: 6,
  title: 'Complejidad Algorítmica y Notación Big-O',
  shortTitle: 'Notación Big-O',
  description:
    'Aprende a medir cómo crecen el tiempo y la memoria de un algoritmo al crecer la entrada N. Convierte soluciones O(n²) en O(n) y espacio O(1).',
  estimatedMinutes: 35,
  widgetId: 'big-o-chart',
  keyTakeaways: [
    'Big-O describe la tasa de crecimiento al aumentar `n`, ignorando constantes multiplicativas.',
    'Eliminar un bucle interno con un `set`, una fórmula matemática o programación dinámica baja el costo drásticamente.',
    'El algoritmo de Kadane resuelve el subarreglo máximo en O(n) tiempo y O(1) espacio.',
  ],
  theorySections: [
    {
      heading: '1. ¿Qué mide realmente Big-O?',
      paragraphs: [
        'Dos programas pueden tardar 1 ms con 10 datos, pero con 100,000 datos uno tarda 5 ms (`O(n)`) y el otro tarda 30 segundos (`O(n²)`). Big-O nos da un vocabulario exacto para anticipar ese comportamiento antes de ejecutar en producción.',
        'Las jerarquías más frecuentes, de mejor a peor escalado, son: `O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)`.',
      ],
      codeExample: {
        title: 'Ejemplo clásico: ¿hay duplicados?',
        code: `# O(n²): compara todos los pares posibles
def hay_dup_lento(nums):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False

# O(n): recuerda los ya vistos en un set
def hay_dup_optimo(nums):
    vistos = set()
    for x in nums:
        if x in vistos:
            return True
        vistos.add(x)
    return False`,
      },
      callout: {
        type: 'info',
        title: 'Intercambio tiempo vs memoria (Space-Time Tradeoff)',
        text: 'Muchas optimizaciones intercambian algo de memoria extra (un `set` o `dict` de tamaño O(n)) para ahorrar muchísimo tiempo (bajar de O(n²) a O(n)).',
      },
    },
    {
      heading: '2. Cuando sí logramos O(n) tiempo y O(1) espacio',
      paragraphs: [
        'Algunos problemas brillantes no necesitan siquiera memoria extra. El número faltante en `0..n` usa la suma de Gauss menos la suma real, y Kadane mantiene solo dos variables (`actual` y `mejor`) para hallar el máximo subarreglo contiguo.',
      ],
      codeExample: {
        title: 'Idea de Kadane',
        code: `# En cada posición decides: ¿extiendo el subarreglo anterior o empiezo de cero aquí?
actual = max(x, actual + x)
mejor = max(mejor, actual)`,
      },
    },
  ],
  quiz: [
    {
      id: 'm6-q1',
      prompt: 'Si `n` se multiplica por 10, ¿cuánto aproximadamente aumentan las operaciones en un algoritmo O(n²)?',
      options: ['Se multiplican por 2', 'Se multiplican por 10', 'Se multiplican por 100', 'Se mantienen constantes'],
      correctIndex: 2,
      explanation: 'Al ser cuadrático: `(10n)² = 100n²`. Por eso un bucle anidado se vuelve lento muy rápido.',
    },
    {
      id: 'm6-q2',
      prompt: '¿Qué complejidad tiene `for i in range(n): ...` seguido de otro `for j in range(n): ...` (no anidados)?',
      options: ['O(1)', 'O(n)', 'O(n²)', 'O(2n²)'],
      correctIndex: 1,
      explanation: '`O(n) + O(n) = O(2n)`, y al descartar la constante multiplicativa queda `O(n)`.',
    },
    {
      id: 'm6-q3',
      prompt: 'Para encontrar el número faltante en `[0..n]` sin ordenar ni usar `set`, ¿qué técnica logra O(n) tiempo y O(1) espacio?',
      options: [
        'Doble bucle for buscando cada número',
        'Ordenar la lista y recorrer',
        'Fórmula esperada n*(n+1)//2 menos sum(nums)',
        'Recursión sin memoización',
      ],
      correctIndex: 2,
      explanation: 'La diferencia entre la suma teórica de `0..n` y `sum(nums)` revela el número faltante en una sola pasada y espacio constante.',
    },
  ],
  exercises: [
    {
      id: 'm6-e1',
      moduleId: 'm6',
      order: 1,
      title: 'Detectar duplicados',
      difficulty: 'Básico',
      entryPoint: 'tiene_duplicados',
      kind: 'function',
      description:
        'Dada una lista de enteros `nums`, devuelve `True` si algún valor aparece al menos dos veces, o `False` si todos son distintos.\n\n**Objetivo:** resuélvelo en O(n) con salida temprana usando un `set`.',
      examples: [
        { input: 'tiene_duplicados([1, 2, 3, 1])', output: 'True' },
        { input: 'tiene_duplicados([1, 2, 3, 4])', output: 'False' },
      ],
      constraints: ['0 ≤ len(nums) ≤ 10⁵', 'Objetivo: O(n) tiempo, evita doble bucle O(n²)'],
      starterCode: `def tiene_duplicados(nums):
    """Retorna True si hay al menos un elemento repetido."""
    pass
`,
      tests: [
        { id: 't1', label: 'Con duplicado', args: [[1, 2, 3, 1]], expected: true },
        { id: 't2', label: 'Todos únicos', args: [[1, 2, 3, 4]], expected: false },
        { id: 't3', label: 'Lista vacía', args: [[]], expected: false },
        { id: 't4', label: 'Duplicado al inicio', args: [[9, 9, 1, 2, 3]], expected: true, hidden: true },
        { id: 't5', label: 'Negativos únicos', args: [[-1, -2, -3, 0]], expected: false, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(n)',
        maxLoopDepth: 1,
        disallowSorting: true,
        customChecks: ['require_hash_structure'],
        benchmarkCode: `def make_input(n):\n    return (list(range(n)),)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Uso de set para detectar el primer repetido en O(n).',
      },
      hintApproach: 'Mantén un conjunto `vistos = set()` mientras recorres `nums`.',
      hintOptimization: 'Si `x in vistos` retorna `True` inmediatamente (más rápido que construir `len(set(nums)) < len(nums)` cuando el duplicado está al inicio).',
      optimalSolution: `def tiene_duplicados(nums):
    """Retorna True si hay al menos un elemento repetido."""
    vistos = set()
    for x in nums:
        if x in vistos:
            return True
        vistos.add(x)
    return False
`,
      optimalExplanation:
        'Evita el doble bucle O(n²) y el ordenamiento O(n log n), además de poder salir en cuanto detecta el primer duplicado.',
    },
    {
      id: 'm6-e2',
      moduleId: 'm6',
      order: 2,
      title: 'Número faltante en 0..n',
      difficulty: 'Intermedio',
      entryPoint: 'numero_faltante',
      kind: 'function',
      description:
        'Recibes una lista `nums` con `n` enteros distintos tomados del rango `[0, n]`. Devuelve el único número del rango que falta.\n\n**Reto:** resuélvelo en O(n) tiempo y **O(1) espacio** (sin `set`, sin `sorted()`, y sin comprobar `i in nums` en un bucle).',
      examples: [
        { input: 'numero_faltante([3, 0, 1])', output: '2' },
        { input: 'numero_faltante([0, 1])', output: '2' },
        { input: 'numero_faltante([9,6,4,2,3,5,7,0,1])', output: '8' },
      ],
      constraints: ['1 ≤ len(nums) ≤ 10⁵', 'Objetivo: O(n) tiempo, O(1) espacio'],
      starterCode: `def numero_faltante(nums):
    """Retorna el único entero faltante en el rango [0, len(nums)]."""
    pass
`,
      tests: [
        { id: 't1', label: 'Falta el 2', args: [[3, 0, 1]], expected: 2 },
        { id: 't2', label: 'Falta el extremo n', args: [[0, 1]], expected: 2 },
        { id: 't3', label: 'Caso 0..9', args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], expected: 8 },
        { id: 't4', label: 'Falta el 0', args: [[1, 2, 3]], expected: 0, hidden: true },
        { id: 't5', label: 'Solo [0]', args: [[0]], expected: 1, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(1)',
        maxLoopDepth: 1,
        disallowSorting: true,
        disallowLinearMembershipInLoop: true,
        benchmarkCode: `def make_input(n):\n    return (list(range(n)),)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Fórmula de Gauss n*(n+1)//2 - sum(nums) (o XOR) en O(n) tiempo y O(1) espacio.',
      },
      hintApproach: 'Calcula cuánto deberían sumar todos los números del 0 al `n`.',
      hintOptimization: '`n = len(nums); return n * (n + 1) // 2 - sum(nums)`.',
      optimalSolution: `def numero_faltante(nums):
    """Retorna el único entero faltante en el rango [0, len(nums)]."""
    n = len(nums)
    esperado = n * (n + 1) // 2
    return esperado - sum(nums)
`,
      optimalExplanation:
        'A diferencia de buscar cada `i` en la lista (O(n²)) o construir un set (O(n) espacio), la suma esperada resuelve el problema en O(n) tiempo y O(1) memoria extra.',
    },
    {
      id: 'm6-e3',
      moduleId: 'm6',
      order: 3,
      title: 'Subarreglo de suma máxima (Kadane)',
      difficulty: 'Reto',
      entryPoint: 'suma_maxima_subarreglo',
      kind: 'function',
      description:
        'Dada una lista no vacía de enteros `nums` (puede contener negativos), encuentra la suma máxima de un subarreglo **contiguo** de al menos un elemento.\n\n**Objetivo:** resuélvelo en O(n) tiempo y O(1) espacio usando el algoritmo de Kadane.',
      examples: [
        { input: 'suma_maxima_subarreglo([-2, 1, -3, 4, -1, 2, 1, -5, 4])', output: '6', explanation: '[4, -1, 2, 1]' },
        { input: 'suma_maxima_subarreglo([-5, -2, -8])', output: '-2' },
      ],
      constraints: ['1 ≤ len(nums) ≤ 10⁵', 'Evita doble o triple bucle'],
      starterCode: `def suma_maxima_subarreglo(nums):
    """Retorna la mayor suma de cualquier subarreglo contiguo no vacío."""
    pass
`,
      tests: [
        { id: 't1', label: 'Clásico de Kadane', args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
        { id: 't2', label: 'Todos negativos', args: [[-5, -2, -8]], expected: -2 },
        { id: 't3', label: 'Un elemento', args: [[7]], expected: 7 },
        { id: 't4', label: 'Todos positivos', args: [[1, 2, 3, 4]], expected: 10, hidden: true },
        { id: 't5', label: 'Mezcla con cero', args: [[-3, 0, -1]], expected: 0, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(1)',
        maxLoopDepth: 1,
        benchmarkCode: `def make_input(n):\n    return ([(i % 7) - 3 for i in range(n)],)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Una sola pasada (Kadane) en O(n) tiempo y O(1) espacio.',
      },
      hintApproach: 'Inicializa `actual = nums[0]` y `mejor = nums[0]`. Recorre desde `nums[1:]`.',
      hintOptimization: 'Si `actual` se vuelve negativo, te conviene reiniciar el subarreglo en `x`: `actual = max(x, actual + x)`.',
      optimalSolution: `def suma_maxima_subarreglo(nums):
    """Retorna la mayor suma de cualquier subarreglo contiguo no vacío."""
    actual = nums[0]
    mejor = nums[0]
    for x in nums[1:]:
        actual = max(x, actual + x)
        if actual > mejor:
            mejor = actual
    return mejor
`,
      optimalExplanation:
        'Kadane evita evaluar todos los O(n²) subarreglos descartando en O(1) cualquier prefijo cuya suma ya empeore el resultado futuro.',
    },
  ],
};
