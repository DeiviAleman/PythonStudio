import { ModuleData } from '../../types/curriculum';

export const module7: ModuleData = {
  id: 'm7',
  number: 7,
  title: 'Patrones Algorítmicos Clave',
  shortTitle: 'Patrones Algorítmicos',
  description:
    'Domina los 4 patrones que resuelven la gran mayoría de problemas clásicos: Tabla Hash, Búsqueda Binaria, Ventana Deslizante y Dos Punteros.',
  estimatedMinutes: 45,
  widgetId: 'binary-search',
  keyTakeaways: [
    'Tabla Hash (Two Sum): almacena lo ya visto para encontrar complementos en O(1).',
    'Búsqueda Binaria: reduce a la mitad el espacio ordenado en cada paso: O(log n).',
    'Ventana Deslizante y Dos Punteros: convierten cálculos repetidos sobre rangos en una sola pasada O(n).',
  ],
  theorySections: [
    {
      heading: '1. Tabla Hash: recuerda para no volver a buscar',
      paragraphs: [
        'En el famoso problema **Two Sum**, probar cada pareja `(i, j)` cuesta O(n²). Si mientras recorres la lista guardas `{valor: indice}` en un diccionario, en cada paso solo preguntas si `objetivo - x` ya está guardado: O(1) por elemento, O(n) total.',
      ],
      codeExample: {
        title: 'Two Sum en O(n)',
        code: `def two_sum(nums, objetivo):
    vistos = {}
    for i, x in enumerate(nums):
        comp = objetivo - x
        if comp in vistos:
            return [vistos[comp], i]
        vistos[x] = i
    return []`,
      },
    },
    {
      heading: '2. Búsqueda Binaria, Ventana Deslizante y Dos Punteros',
      paragraphs: [
        'Cuando la entrada está **ordenada**, la búsqueda binaria descarta la mitad de los candidatos por iteración (`izq = 0, der = len(nums) - 1, mid = (izq + der) // 2`).',
        'Para subarreglos contiguos de tamaño fijo `k`, la **ventana deslizante** suma el elemento que entra y resta el que sale en O(1) por paso, evitando recalcular los `k` elementos cada vez.',
      ],
      codeExample: {
        title: 'Ventana deslizante de tamaño k',
        code: `ventana = sum(nums[:k])
mejor = ventana
for i in range(k, len(nums)):
    ventana += nums[i] - nums[i - k]
    mejor = max(mejor, ventana)`,
      },
      callout: {
        type: 'pitfall',
        title: 'Error común en búsqueda binaria',
        text: 'Asegúrate de actualizar `izq = mid + 1` y `der = mid - 1` (no `mid`), y usar `while izq <= der:` para evitar bucles infinitos cuando quedan 1 o 2 elementos.',
      },
    },
  ],
  quiz: [
    {
      id: 'm7-q1',
      prompt: '¿Qué requisito previo indispensable necesita la búsqueda binaria clásica?',
      options: [
        'Que todos los elementos sean positivos',
        'Que no haya elementos repetidos',
        'Que la lista esté ordenada',
        'Que el tamaño sea potencia de 2',
      ],
      correctIndex: 2,
      explanation: 'Descartar una mitad solo es válido si todos los elementos de un lado son menores o mayores que el punto medio.',
    },
    {
      id: 'm7-q2',
      prompt: '¿Cuántas comparaciones como máximo realiza la búsqueda binaria sobre 1,000,000 de elementos?',
      options: ['Alrededor de 20', 'Alrededor de 1,000', 'Alrededor de 500,000', '1,000,000'],
      correctIndex: 0,
      explanation: '`log₂(1,000,000) ≈ 19.93`, así que en máximo 20 pasos descarta casi todo el millón.',
    },
    {
      id: 'm7-q3',
      prompt: 'En ventana deslizante de tamaño fijo `k`, ¿cómo actualizas la suma al avanzar una posición?',
      options: [
        'Volviendo a llamar sum(nums[i-k+1:i+1])',
        'Sumando el nuevo elemento que entra y restando el que sale',
        'Ordenando la ventana',
        'Multiplicando por k',
      ],
      correctIndex: 1,
      explanation: 'Sumar el nuevo y restar el antiguo toma O(1) por paso, logrando O(n) total en vez de O(n · k).',
    },
  ],
  exercises: [
    {
      id: 'm7-e1',
      moduleId: 'm7',
      order: 1,
      title: 'Two Sum (Hash Map)',
      difficulty: 'Intermedio',
      entryPoint: 'two_sum',
      kind: 'function',
      description:
        'Dada una lista de enteros `nums` y un entero `objetivo`, devuelve los índices `[i, j]` (`i < j`) de los dos números que suman exactamente `objetivo`. Si no existe pareja, devuelve `[]`.\n\n**Reto:** una solución con doble bucle `for` es O(n²) y será marcada como subóptima. Logra O(n) usando un diccionario.',
      examples: [
        { input: 'two_sum([2, 7, 11, 15], 9)', output: '[0, 1]' },
        { input: 'two_sum([3, 2, 4], 6)', output: '[1, 2]' },
        { input: 'two_sum([3, 3], 6)', output: '[0, 1]' },
      ],
      constraints: ['2 ≤ len(nums) ≤ 10⁵', 'No puedes usar el mismo índice dos veces', 'Objetivo: O(n) tiempo'],
      starterCode: `def two_sum(nums, objetivo):
    """Retorna [i, j] tales que nums[i] + nums[j] == objetivo en O(n)."""
    pass
`,
      tests: [
        { id: 't1', label: 'Primeros dos', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { id: 't2', label: 'En medio', args: [[3, 2, 4], 6], expected: [1, 2] },
        { id: 't3', label: 'Valores duplicados', args: [[3, 3], 6], expected: [0, 1] },
        { id: 't4', label: 'Con negativos', args: [[-3, 4, 3, 90], 0], expected: [0, 2], hidden: true },
        { id: 't5', label: 'Sin solución', args: [[1, 2, 3], 10], expected: [], hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(n)',
        maxLoopDepth: 1,
        customChecks: ['require_hash_structure'],
        benchmarkCode: `def make_input(n):\n    return (list(range(n)), n * 2 - 3)`,
        benchmarkSizes: [30, 120, 480],
        criteriaSummary: 'Una sola pasada con diccionario {valor: indice} en O(n).',
      },
      hintApproach: 'Por cada `x` en `enumerate(nums)`, el número que te falta es `complemento = objetivo - x`.',
      hintOptimization: 'Usa un diccionario `vistos = {}` para comprobar `if complemento in vistos:` en O(1) antes de guardar `vistos[x] = i`.',
      optimalSolution: `def two_sum(nums, objetivo):
    """Retorna [i, j] tales que nums[i] + nums[j] == objetivo en O(n)."""
    vistos = {}
    for i, x in enumerate(nums):
        complemento = objetivo - x
        if complemento in vistos:
            return [vistos[complemento], i]
        vistos[x] = i
    return []
`,
      optimalExplanation:
        'Guardar los valores vistos en un dict elimina el bucle interno: cada elemento se inspecciona una sola vez con búsquedas O(1), bajando de O(n²) a O(n).',
    },
    {
      id: 'm7-e2',
      moduleId: 'm7',
      order: 2,
      title: 'Búsqueda binaria exacta',
      difficulty: 'Intermedio',
      entryPoint: 'busqueda_binaria',
      kind: 'function',
      description:
        'Dada una lista **ordenada ascendentemente** `nums` y un valor `objetivo`, devuelve el índice donde se encuentra `objetivo`, o `-1` si no está.\n\n**Reto:** debes lograr complejidad **O(log n)** usando dos límites (`izq`, `der`) y punto medio `// 2` (no `nums.index()` ni bucle lineal).',
      examples: [
        { input: 'busqueda_binaria([1, 3, 5, 7, 9, 11], 7)', output: '3' },
        { input: 'busqueda_binaria([1, 3, 5, 7], 4)', output: '-1' },
      ],
      constraints: ['0 ≤ len(nums) ≤ 10⁶', 'Objetivo: O(log n) tiempo y O(1) espacio'],
      starterCode: `def busqueda_binaria(nums, objetivo):
    """Retorna el índice de objetivo en nums (ordenada) o -1."""
    pass
`,
      tests: [
        { id: 't1', label: 'Elemento presente', args: [[1, 3, 5, 7, 9, 11], 7], expected: 3 },
        { id: 't2', label: 'Elemento ausente', args: [[1, 3, 5, 7], 4], expected: -1 },
        { id: 't3', label: 'Lista vacía', args: [[], 5], expected: -1 },
        { id: 't4', label: 'Primer elemento', args: [[10, 20, 30, 40], 10], expected: 0, hidden: true },
        { id: 't5', label: 'Último elemento', args: [[10, 20, 30, 40], 40], expected: 3, hidden: true },
        { id: 't6', label: 'Un elemento igual', args: [[5], 5], expected: 0, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(log n)',
        targetSpaceComplexity: 'O(1)',
        maxLoopDepth: 1,
        customChecks: ['require_binary_search'],
        benchmarkCode: `def make_input(n):\n    return (list(range(n)), n - 1)`,
        benchmarkSizes: [16, 128, 1024, 8192],
        criteriaSummary: 'Partición iterativa por la mitad (izq + der) // 2 en O(log n).',
      },
      hintApproach: 'Inicia `izq = 0` y `der = len(nums) - 1`. Mientras `izq <= der`, calcula `mid = (izq + der) // 2`.',
      hintOptimization: 'Si `nums[mid] < objetivo` mueve `izq = mid + 1`; si es mayor, mueve `der = mid - 1`.',
      optimalSolution: `def busqueda_binaria(nums, objetivo):
    """Retorna el índice de objetivo en nums (ordenada) o -1."""
    izq, der = 0, len(nums) - 1
    while izq <= der:
        mid = (izq + der) // 2
        if nums[mid] == objetivo:
            return mid
        if nums[mid] < objetivo:
            izq = mid + 1
        else:
            der = mid - 1
    return -1
`,
      optimalExplanation:
        'Cada comparación descarta la mitad del arreglo restante, logrando O(log n) tiempo y O(1) espacio.',
    },
    {
      id: 'm7-e3',
      moduleId: 'm7',
      order: 3,
      title: 'Ventana deslizante: suma máxima k',
      difficulty: 'Intermedio',
      entryPoint: 'max_suma_ventana',
      kind: 'function',
      description:
        'Dada una lista de enteros `nums` y un entero positivo `k` (`1 <= k <= len(nums)`), encuentra la suma máxima de cualquier subarreglo contiguo de exactamente `k` elementos.\n\n**Reto:** no recalcules `sum(nums[i:i+k])` dentro del bucle (eso cuesta O(n · k)). Usa una ventana deslizante O(n).',
      examples: [
        { input: 'max_suma_ventana([2, 1, 5, 1, 3, 2], 3)', output: '9', explanation: '[5, 1, 3]' },
        { input: 'max_suma_ventana([2, 3, 4, 1, 5], 2)', output: '7', explanation: '[3, 4]' },
      ],
      constraints: ['1 ≤ k ≤ len(nums) ≤ 10⁵', 'Objetivo: O(n) tiempo y O(1) espacio'],
      starterCode: `def max_suma_ventana(nums, k):
    """Retorna la suma máxima de una ventana contigua de longitud k."""
    pass
`,
      tests: [
        { id: 't1', label: 'Ventana k=3', args: [[2, 1, 5, 1, 3, 2], 3], expected: 9 },
        { id: 't2', label: 'Ventana k=2', args: [[2, 3, 4, 1, 5], 2], expected: 7 },
        { id: 't3', label: 'k igual a len', args: [[1, 2, 3], 3], expected: 6 },
        { id: 't4', label: 'Negativos', args: [[-4, -1, -2, -5], 2], expected: -3, hidden: true },
        { id: 't5', label: 'Ventana k=1', args: [[3, 9, 2], 1], expected: 9, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(1)',
        maxLoopDepth: 1,
        benchmarkCode: `def make_input(n):\n    return ([i % 10 for i in range(n)], max(1, n // 3))`,
        benchmarkSizes: [30, 120, 480],
        criteriaSummary: 'Ventana deslizante actualizando suma en O(1) por paso.',
      },
      hintApproach: 'Calcula primero la suma inicial de los primeros `k` elementos: `ventana = sum(nums[:k])`.',
      hintOptimization: 'Avanza `i` desde `k` hasta `len(nums) - 1` actualizando `ventana += nums[i] - nums[i - k]`.',
      optimalSolution: `def max_suma_ventana(nums, k):
    """Retorna la suma máxima de una ventana contigua de longitud k."""
    ventana = sum(nums[:k])
    mejor = ventana
    for i in range(k, len(nums)):
        ventana += nums[i] - nums[i - k]
        if ventana > mejor:
            mejor = ventana
    return mejor
`,
      optimalExplanation:
        'Al reutilizar la suma anterior y ajustar solo los dos extremos, el costo baja de O(n · k) a O(n) exacto sin importar qué tan grande sea `k`.',
    },
    {
      id: 'm7-e4',
      moduleId: 'm7',
      order: 4,
      title: 'Par con suma en lista ordenada',
      difficulty: 'Reto',
      entryPoint: 'par_suma_ordenada',
      kind: 'function',
      description:
        'Dada una lista **ordenada ascendentemente** `nums` y un entero `objetivo`, determina si existen dos índices distintos `i < j` tales que `nums[i] + nums[j] == objetivo`. Devuelve `True` o `False`.\n\n**Reto:** usa el patrón de **dos punteros** desde los extremos para lograr O(n) tiempo y O(1) espacio.',
      examples: [
        { input: 'par_suma_ordenada([1, 2, 4, 6, 10], 8)', output: 'True', explanation: '2 + 6 = 8' },
        { input: 'par_suma_ordenada([1, 2, 3, 9], 8)', output: 'False' },
      ],
      constraints: ['0 ≤ len(nums) ≤ 10⁵', 'Objetivo: O(n) tiempo, O(1) espacio'],
      starterCode: `def par_suma_ordenada(nums, objetivo):
    """Retorna True si dos elementos distintos suman objetivo (lista ordenada)."""
    pass
`,
      tests: [
        { id: 't1', label: 'Existe pareja', args: [[1, 2, 4, 6, 10], 8], expected: true },
        { id: 't2', label: 'No existe pareja', args: [[1, 2, 3, 9], 8], expected: false },
        { id: 't3', label: 'Duplicados válidos', args: [[1, 4, 4, 9], 8], expected: true },
        { id: 't4', label: 'Con negativos', args: [[-10, -3, 1, 4, 7], -6], expected: true, hidden: true },
        { id: 't5', label: 'Un elemento', args: [[4], 8], expected: false, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(1)',
        maxLoopDepth: 1,
        benchmarkCode: `def make_input(n):\n    return (list(range(n)), n * 2)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Dos punteros (izq, der) convergiendo en O(n) tiempo y O(1) espacio.',
      },
      hintApproach: 'Coloca `izq = 0` y `der = len(nums) - 1`. Calcula `suma = nums[izq] + nums[der]`.',
      hintOptimization: 'Si `suma < objetivo`, incrementa `izq += 1`. Si `suma > objetivo`, decrementa `der -= 1`.',
      optimalSolution: `def par_suma_ordenada(nums, objetivo):
    """Retorna True si dos elementos distintos suman objetivo (lista ordenada)."""
    izq, der = 0, len(nums) - 1
    while izq < der:
        suma = nums[izq] + nums[der]
        if suma == objetivo:
            return True
        if suma < objetivo:
            izq += 1
        else:
            der -= 1
    return False
`,
      optimalExplanation:
        'Aprovechar el orden con dos punteros permite descartar filas o columnas completas en cada paso, logrando O(n) tiempo y espacio constante O(1).',
    },
  ],
};
