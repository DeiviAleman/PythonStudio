import { ModuleData } from '../../types/curriculum';

export const module3: ModuleData = {
  id: 'm3',
  number: 3,
  title: 'Bucles, Invariantes y Patrones de Iteración',
  shortTitle: 'Bucles e Invariantes',
  description:
    'Aprende a razonar sobre bucles usando invariantes, evitar concatenaciones O(n²) y reconocer cuándo una fórmula reemplaza toda una iteración.',
  estimatedMinutes: 35,
  widgetId: 'loop-trace',
  keyTakeaways: [
    'Un invariante de bucle es una propiedad que se mantiene verdadera antes y después de cada iteración.',
    'Nunca concatenes strings con `+=` dentro de un bucle grande: acumula en lista y usa `"".join()`.',
    'Puedes rastrear máximo y segundo mayor en una sola pasada O(n) sin ordenar la lista.',
  ],
  theorySections: [
    {
      heading: '1. Invariantes: cómo estar seguro de que tu bucle es correcto',
      paragraphs: [
        'Muchos bugs de tipo off-by-one (`<` vs `<=`, `range(n)` vs `range(n + 1)`) ocurren cuando no tenemos claro qué representa cada variable al final de una vuelta.',
        'Por ejemplo, al calcular la suma de una lista, el invariante es: "al terminar la iteración `i`, `total` contiene exactamente la suma de los primeros `i + 1` elementos". Si eso se cumple al inicio, se mantiene en cada paso y termina al acabar la lista, el algoritmo está demostrado correcto.',
      ],
      codeExample: {
        title: 'Bucle con invariante claro',
        code: `def contar_pares(nums):
    # Invariante: 'pares' guarda cuántos números pares vimos hasta ahora
    pares = 0
    for x in nums:
        if x % 2 == 0:
            pares += 1
    return pares`,
      },
      callout: {
        type: 'pitfall',
        title: 'Error común: concatenar strings con += en un bucle',
        text: 'Como `str` es inmutable, hacer `texto += item` en un bucle de `n` pasos crea `n` copias cada vez más largas, degradando el rendimiento de O(n) a O(n²). Acumula en una lista y usa `", ".join(partes)`.',
      },
    },
    {
      heading: '2. El poder de Gauss: O(1) vs O(n)',
      paragraphs: [
        'Sumar los números del 1 al `n` con un bucle `for` funciona, pero si `n = 10⁹` tardará minutos. La fórmula cerrada de Gauss `n * (n + 1) // 2` devuelve el resultado exacto en una sola multiplicación y división: O(1).',
      ],
      codeExample: {
        title: 'Comparativa directa',
        code: `def suma_lenta(n):       # O(n)
    total = 0
    for i in range(1, n + 1):
        total += i
    return total

def suma_optima(n):      # O(1)
    return n * (n + 1) // 2`,
      },
    },
  ],
  quiz: [
    {
      id: 'm3-q1',
      prompt: '¿Qué complejidad temporal tiene concatenar `n` elementos uno por uno con `s += str(x)` dentro de un `for`?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²) en el caso general por copias repetidas'],
      correctIndex: 3,
      explanation:
        'Al ser inmutables las cadenas, cada concatenación copia todo el contenido previo; la suma 1+2+...+n crece como O(n²). Con `join` se reduce a O(n).',
    },
    {
      id: 'm3-q2',
      prompt: 'Para encontrar el segundo mayor de una lista sin modificarla ni ordenarla, ¿cuál es la mejor complejidad?',
      options: ['O(n²) con doble bucle', 'O(n log n) con sorted()', 'O(n) con dos variables en una pasada', 'O(1)'],
      correctIndex: 2,
      explanation:
        'Rastreando `mayor` y `segundo` en un único recorrido encuentras la respuesta en O(n) tiempo y O(1) espacio.',
    },
    {
      id: 'm3-q3',
      prompt: '¿Qué valores genera `range(2, 10, 3)`?',
      options: ['[2, 5, 8]', '[2, 5, 8, 11]', '[3, 6, 9]', '[2, 3, 10]'],
      correctIndex: 0,
      explanation: 'Comienza en 2, avanza de 3 en 3 y se detiene estrictamente antes de 10: `2, 5, 8`.',
    },
  ],
  exercises: [
    {
      id: 'm3-e1',
      moduleId: 'm3',
      order: 1,
      title: 'Suma de 1 hasta n (Gauss)',
      difficulty: 'Básico',
      entryPoint: 'suma_hasta_n',
      kind: 'function',
      description:
        'Calcula la suma de todos los enteros desde `1` hasta `n` (inclusive). Si `n <= 0`, devuelve `0`.\n\n**Reto de optimalidad:** si usas un bucle `for`, funcionará con números pequeños pero será evaluado como subóptimo O(n). Encuentra la fórmula matemática O(1).',
      examples: [
        { input: 'suma_hasta_n(5)', output: '15', explanation: '1 + 2 + 3 + 4 + 5 = 15' },
        { input: 'suma_hasta_n(100)', output: '5050' },
        { input: 'suma_hasta_n(0)', output: '0' },
      ],
      constraints: ['-10⁶ ≤ n ≤ 10⁹', 'Objetivo: O(1) tiempo y O(1) espacio'],
      starterCode: `def suma_hasta_n(n):
    """Retorna 1 + 2 + ... + n. Si n <= 0 retorna 0."""
    pass
`,
      tests: [
        { id: 't1', label: 'n = 5', args: [5], expected: 15 },
        { id: 't2', label: 'n = 100', args: [100], expected: 5050 },
        { id: 't3', label: 'n = 0', args: [0], expected: 0 },
        { id: 't4', label: 'n negativo', args: [-10], expected: 0, hidden: true },
        { id: 't5', label: 'n = 100000', args: [100000], expected: 5000050000, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(1)',
        targetSpaceComplexity: 'O(1)',
        disallowLoop: true,
        strictComplexity: true,
        benchmarkCode: `def make_input(n):\n    return (n,)`,
        benchmarkSizes: [20, 100, 500],
        criteriaSummary: 'Fórmula de Gauss n * (n + 1) // 2 en tiempo constante O(1).',
      },
      hintApproach: 'Empareja el primer número con el último: `1 + n`, `2 + (n - 1)`, etc.',
      hintOptimization: 'Hay `n / 2` parejas que suman `n + 1`, así que el total exacto entero es `n * (n + 1) // 2`.',
      optimalSolution: `def suma_hasta_n(n):
    """Retorna 1 + 2 + ... + n. Si n <= 0 retorna 0."""
    if n <= 0:
        return 0
    return n * (n + 1) // 2
`,
      optimalExplanation:
        'La fórmula de Gauss reemplaza un bucle de `n` pasos por solo tres operaciones aritméticas: O(1) incluso si `n` es mil millones.',
    },
    {
      id: 'm3-e2',
      moduleId: 'm3',
      order: 2,
      title: 'Constructor de etiquetas CSV',
      difficulty: 'Intermedio',
      entryPoint: 'construir_csv',
      kind: 'function',
      description:
        'Dada una lista de etiquetas `etiquetas`, limpia cada una (quita espacios extremos), ignora las que queden vacías y únelas con `", "` (coma seguida de espacio).\n\n**Importante:** evita construir la cadena final usando `+=` dentro de un bucle.',
      examples: [
        { input: 'construir_csv([" python ", "", "algoritmos", "  "])', output: '"python, algoritmos"' },
        { input: 'construir_csv([])', output: '""' },
      ],
      constraints: ['0 ≤ len(etiquetas) ≤ 10⁵', 'Objetivo: O(n) tiempo usando lista + join()'],
      starterCode: `def construir_csv(etiquetas):
    """Limpia etiquetas no vacías y las une con ', '."""
    pass
`,
      tests: [
        { id: 't1', label: 'Mezcla con vacíos', args: [[' python ', '', 'algoritmos', '  ']], expected: 'python, algoritmos' },
        { id: 't2', label: 'Lista vacía', args: [[]], expected: '' },
        { id: 't3', label: 'Un solo elemento', args: [['  solo  ']], expected: 'solo' },
        { id: 't4', label: 'Todos vacíos', args: [['', '   ', '\t']], expected: '', hidden: true },
        { id: 't5', label: 'Tres tags', args: [['a', ' b', 'c ']], expected: 'a, b, c', hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(n)',
        disallowStringConcatInLoop: true,
        maxLoopDepth: 1,
        benchmarkCode: `def make_input(n):\n    return ([" tag "] * n,)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Usa lista temporal (o comprensión) + ", ".join(...) para garantizar O(n).',
      },
      hintApproach: 'Aplica `.strip()` a cada etiqueta y quédate solo con las que no estén vacías.',
      hintOptimization: 'Usa `", ".join(limpias)` en lugar de ir concatenando `resultado += tag + ", "`.',
      optimalSolution: `def construir_csv(etiquetas):
    """Limpia etiquetas no vacías y las une con ', '."""
    limpias = [tag.strip() for tag in etiquetas if tag.strip()]
    return ", ".join(limpias)
`,
      optimalExplanation:
        'Al guardar las etiquetas limpias en una lista y ejecutar `", ".join(...)` al final, Python calcula el tamaño total una sola vez y evita copias cuadráticas.',
    },
    {
      id: 'm3-e3',
      moduleId: 'm3',
      order: 3,
      title: 'Segundo mayor en una pasada',
      difficulty: 'Intermedio',
      entryPoint: 'segundo_mayor',
      kind: 'function',
      description:
        'Dada una lista de números `nums`, devuelve el segundo valor **distinto** más grande. Si no existe (menos de 2 valores distintos), devuelve `None`.\n\n**Reto:** resuélvelo en una sola pasada O(n) y espacio O(1), sin usar `sorted()` ni `.sort()`.',
      examples: [
        { input: 'segundo_mayor([10, 5, 20, 20, 8])', output: '10' },
        { input: 'segundo_mayor([7, 7, 7])', output: 'None' },
        { input: 'segundo_mayor([-5, -2, -10])', output: '-5' },
      ],
      constraints: ['0 ≤ len(nums) ≤ 10⁵', 'Puede contener negativos y duplicados', 'Objetivo: O(n) tiempo, O(1) espacio'],
      starterCode: `def segundo_mayor(nums):
    """Retorna el segundo valor distinto más grande o None."""
    pass
`,
      tests: [
        { id: 't1', label: 'Con duplicado del máximo', args: [[10, 5, 20, 20, 8]], expected: 10 },
        { id: 't2', label: 'Todos iguales', args: [[7, 7, 7]], expected: null },
        { id: 't3', label: 'Solo negativos', args: [[-5, -2, -10]], expected: -5 },
        { id: 't4', label: 'Lista vacía', args: [[]], expected: null, hidden: true },
        { id: 't5', label: 'Un elemento', args: [[42]], expected: null, hidden: true },
        { id: 't6', label: 'Orden descendente', args: [[99, 50, 10]], expected: 50, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(1)',
        disallowSorting: true,
        maxLoopDepth: 1,
        benchmarkCode: `def make_input(n):\n    return (list(range(n)),)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Una única pasada manteniendo `mayor` y `segundo` sin ordenar.',
      },
      hintApproach: 'Inicializa `mayor = None` y `segundo = None` para funcionar correctamente incluso con números negativos.',
      hintOptimization: 'Si `x > mayor`, entonces `segundo = mayor` y `mayor = x`. Si `x < mayor` y (`segundo is None` o `x > segundo`), actualiza `segundo = x`.',
      optimalSolution: `def segundo_mayor(nums):
    """Retorna el segundo valor distinto más grande o None."""
    mayor = None
    segundo = None
    for x in nums:
        if mayor is None or x > mayor:
            segundo = mayor
            mayor = x
        elif x != mayor and (segundo is None or x > segundo):
            segundo = x
    return segundo
`,
      optimalExplanation:
        'Mantener dos punteros/valores en un solo ciclo evita el costo O(n log n) del ordenamiento y el espacio O(n) de crear un `set`.',
    },
  ],
};
