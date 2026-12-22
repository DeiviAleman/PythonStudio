import { ModuleData } from '../../types/curriculum';

export const module5: ModuleData = {
  id: 'm5',
  number: 5,
  title: 'Estructuras de Datos Fundamentales (list, tuple, dict, set)',
  shortTitle: 'Estructuras de Datos',
  description:
    'Elegir la estructura adecuada transforma algoritmos lentos O(n²) en soluciones elegantes O(n). Compara costos reales de listas, tuplas, conjuntos y diccionarios.',
  estimatedMinutes: 35,
  widgetId: 'ds-costs',
  keyTakeaways: [
    'Comprobar `x in lista` cuesta O(n); comprobar `x in set` o `x in dict` cuesta O(1) promedio.',
    'Las tuplas son inmutables y pueden usarse como claves de diccionario; las listas no.',
    'Un diccionario con clave canónica agrupa elementos equivalentes (como anagramas) en una sola pasada.',
  ],
  theorySections: [
    {
      heading: '1. ¿Por qué la estructura de datos importa más que la sintaxis?',
      paragraphs: [
        'Las listas guardan elementos en posiciones contiguas: acceder por índice (`lista[i]`) es O(1), pero buscar si un elemento existe (`x in lista`) obliga a revisar elemento por elemento hasta el final en el peor caso: O(n).',
        'En cambio, `set` y `dict` usan tablas hash: calculan una posición casi directa a partir de la clave, logrando búsquedas, inserciones y borrados en tiempo promedio O(1).',
      ],
      codeExample: {
        title: 'De O(n²) a O(n) con un set',
        code: `# Lento O(n * m): 'in lista_b' recorre lista_b cada vez
comunes_lento = [x for x in lista_a if x in lista_b]

# Rápido O(n + m): 'in set_b' cuesta O(1)
set_b = set(lista_b)
comunes_rapido = [x for x in lista_a if x in set_b]`,
      },
      callout: {
        type: 'tip',
        title: 'Regla de oro',
        text: 'Siempre que te descubras preguntando `if x in coleccion:` dentro de un bucle, pregúntate: ¿puedo convertir `coleccion` en un `set` o `dict` antes del bucle?',
      },
    },
    {
      heading: '2. Agrupar y contar con diccionarios',
      paragraphs: [
        'El patrón `conteo[k] = conteo.get(k, 0) + 1` (o `collections.Counter`) permite contar frecuencias en O(n). Para agrupar objetos relacionados, diseña una **clave inmutable** (como una tupla de 26 conteos de letras para anagramas).',
      ],
      codeExample: {
        title: 'Clave canónica con tupla',
        code: `def contar_palabras(palabras):
    freq = {}
    for p in palabras:
        freq[p] = freq.get(p, 0) + 1
    return freq`,
      },
    },
  ],
  quiz: [
    {
      id: 'm5-q1',
      prompt: '¿Qué estructura debes elegir si vas a comprobar 50,000 veces si un ID ya fue visto?',
      options: ['list', 'tuple', 'set', 'str'],
      correctIndex: 2,
      explanation: 'Un `set` ofrece pertenencia promedio O(1) gracias a su tabla hash, frente a O(n) en `list` o `tuple`.',
    },
    {
      id: 'm5-q2',
      prompt: '¿Cuál de los siguientes objetos NO puede ser clave de un diccionario en Python?',
      options: ['(1, 2)', '"clave"', '42', '[1, 2]'],
      correctIndex: 3,
      explanation: 'Las listas son mutables y por tanto no son hashables (`TypeError: unhashable type: list`).',
    },
    {
      id: 'm5-q3',
      prompt: '¿Qué costo tiene `lista.insert(0, x)` en una lista de `n` elementos?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
      correctIndex: 2,
      explanation: 'Insertar al inicio obliga a desplazar los `n` elementos una posición a la derecha en memoria contigua.',
    },
  ],
  exercises: [
    {
      id: 'm5-e1',
      moduleId: 'm5',
      order: 1,
      title: 'Contador de frecuencias',
      difficulty: 'Básico',
      entryPoint: 'contar_frecuencias',
      kind: 'function',
      description:
        'Dada una lista `elementos`, devuelve un diccionario que asocie cada elemento único con la cantidad de veces que aparece.\n\n**Importante:** evita llamar a `elementos.count(x)` dentro de un bucle porque eso convierte una tarea O(n) en O(n²).',
      examples: [
        { input: 'contar_frecuencias(["a", "b", "a", "c", "b", "a"])', output: '{"a": 3, "b": 2, "c": 1}' },
        { input: 'contar_frecuencias([])', output: '{}' },
      ],
      constraints: ['0 ≤ len(elementos) ≤ 10⁵', 'Objetivo: O(n) tiempo'],
      starterCode: `def contar_frecuencias(elementos):
    """Retorna un dict con la frecuencia de cada elemento en O(n)."""
    pass
`,
      tests: [
        { id: 't1', label: 'Letras repetidas', args: [['a', 'b', 'a', 'c', 'b', 'a']], expected: { a: 3, b: 2, c: 1 } },
        { id: 't2', label: 'Lista vacía', args: [[]], expected: {} },
        { id: 't3', label: 'Enteros', args: [[1, 2, 1, 1]], expected: { 1: 3, 2: 1 } },
        { id: 't4', label: 'Un único elemento', args: [['py']], expected: { py: 1 }, hidden: true },
        { id: 't5', label: 'Todos distintos', args: [[10, 20, 30]], expected: { 10: 1, 20: 1, 30: 1 }, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(n)',
        disallowLinearMembershipInLoop: true,
        customChecks: ['require_hash_structure'],
        benchmarkCode: `def make_input(n):\n    return ([i % 17 for i in range(n)],)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Una sola pasada acumulando en un diccionario en O(n).',
      },
      hintApproach: 'Crea un diccionario vacío `freq = {}` y recorre `elementos`.',
      hintOptimization: 'En cada paso haz `freq[x] = freq.get(x, 0) + 1`. No uses `elementos.count(x)` dentro del bucle.',
      optimalSolution: `def contar_frecuencias(elementos):
    """Retorna un dict con la frecuencia de cada elemento en O(n)."""
    freq = {}
    for item in elementos:
        freq[item] = freq.get(item, 0) + 1
    return freq
`,
      optimalExplanation:
        'Cada acceso y actualización en el diccionario cuesta O(1) promedio, por lo que contar toda la lista toma una única pasada O(n).',
    },
    {
      id: 'm5-e2',
      moduleId: 'm5',
      order: 2,
      title: 'Elementos comunes sin duplicados',
      difficulty: 'Intermedio',
      entryPoint: 'elementos_comunes',
      kind: 'function',
      description:
        'Dadas dos listas `a` y `b`, devuelve una lista con los elementos que aparecen en **ambas**, sin duplicados (el orden no importa).\n\n**Reto:** resuélvelo en O(n + m) usando conjuntos (`set`), evitando comprobar `x in b` directamente dentro de un bucle.',
      examples: [
        { input: 'elementos_comunes([1, 2, 2, 3], [2, 3, 4])', output: '[2, 3]' },
        { input: 'elementos_comunes([1, 5], [2, 3])', output: '[]' },
      ],
      constraints: ['0 ≤ len(a), len(b) ≤ 10⁵', 'Objetivo: O(n + m) tiempo'],
      starterCode: `def elementos_comunes(a, b):
    """Retorna los elementos presentes en ambas listas sin duplicados."""
    pass
`,
      tests: [
        { id: 't1', label: 'Intersección con duplicados', args: [[1, 2, 2, 3], [2, 3, 4]], expected: [2, 3], unordered: true },
        { id: 't2', label: 'Sin coincidencias', args: [[1, 5], [2, 3]], expected: [], unordered: true },
        { id: 't3', label: 'Lista vacía', args: [[], [1, 2]], expected: [], unordered: true },
        { id: 't4', label: 'Strings', args: [['py', 'js', 'py'], ['go', 'py', 'py']], expected: ['py'], unordered: true, hidden: true },
        { id: 't5', label: 'Idénticas', args: [[3, 1, 2], [2, 3, 1]], expected: [1, 2, 3], unordered: true, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(n)',
        disallowLinearMembershipInLoop: true,
        customChecks: ['require_hash_structure'],
        benchmarkCode: `def make_input(n):\n    return (list(range(n)), list(range(n // 2, n + n // 2)))`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Usa intersección de conjuntos `list(set(a) & set(b))` en O(n + m).',
      },
      hintApproach: 'Convierte ambas listas a `set` para eliminar duplicados y habilitar búsquedas en O(1).',
      hintOptimization: 'En Python `list(set(a) & set(b))` calcula la intersección de manera directa y eficiente en O(n + m).',
      optimalSolution: `def elementos_comunes(a, b):
    """Retorna los elementos presentes en ambas listas sin duplicados."""
    return list(set(a) & set(b))
`,
      optimalExplanation:
        'Comprobar `x in b` sobre una lista dentro de un bucle cuesta O(n * m). Usando sets se reduce a O(n + m) gracias al acceso hash O(1).',
    },
    {
      id: 'm5-e3',
      moduleId: 'm5',
      order: 3,
      title: 'Agrupar anagramas',
      difficulty: 'Reto',
      entryPoint: 'agrupar_anagramas',
      kind: 'function',
      description:
        'Dada una lista de palabras en minúsculas `palabras`, agrúpalas en sublistas donde todas las palabras de un grupo sean anagramas entre sí (contienen exactamente las mismas letras en cualquier orden). El orden de los grupos y de las palabras no importa.',
      examples: [
        {
          input: 'agrupar_anagramas(["amor", "roma", "sol", "mora", "los", "pan"])',
          output: '[["amor", "roma", "mora"], ["sol", "los"], ["pan"]]',
        },
      ],
      constraints: ['Palabras en minúsculas a-z', 'Objetivo: O(n · k) donde k es la longitud promedio de cada palabra'],
      starterCode: `def agrupar_anagramas(palabras):
    """Agrupa las palabras que son anagramas entre sí."""
    pass
`,
      tests: [
        {
          id: 't1',
          label: 'Grupos clásicos',
          args: [['amor', 'roma', 'sol', 'mora', 'los', 'pan']],
          expected: [['amor', 'roma', 'mora'], ['sol', 'los'], ['pan']],
          unorderedGroups: true,
        },
        {
          id: 't2',
          label: 'Lista vacía',
          args: [[]],
          expected: [],
          unorderedGroups: true,
        },
        {
          id: 't3',
          label: 'Una sola palabra',
          args: [['python']],
          expected: [['python']],
          unorderedGroups: true,
        },
        {
          id: 't4',
          label: 'Inglés eat/tea/tan',
          args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']],
          expected: [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']],
          unorderedGroups: true,
          hidden: true,
        },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(n)',
        maxLoopDepth: 1,
        customChecks: ['require_hash_structure'],
        benchmarkCode: `def make_input(n):\n    base = ["abcd", "dcba", "efgh", "hgfe"]\n    return ([base[i % 4] for i in range(n)],)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Diccionario hash usando clave canónica (ej. firma de letras o palabra ordenada).',
      },
      hintApproach: 'Dos palabras son anagramas si comparten la misma clave canónica al agruparlas en un diccionario `grupos = {}`.',
      hintOptimization: 'Puedes usar `"".join(sorted(p))` o mejor aún una tupla de 26 contadores de letras (`tuple(conteo)`) para evitar incluso el `sort` por palabra.',
      optimalSolution: `def agrupar_anagramas(palabras):
    """Agrupa las palabras que son anagramas entre sí."""
    grupos = {}
    for palabra in palabras:
        conteo = [0] * 26
        for ch in palabra:
            idx = ord(ch) - ord("a")
            if 0 <= idx < 26:
                conteo[idx] += 1
        clave = tuple(conteo)
        if clave not in grupos:
            grupos[clave] = []
        grupos[clave].append(palabra)
    return list(grupos.values())
`,
      optimalExplanation:
        'Al usar la tupla de 26 frecuencias como clave inmutable de diccionario, agrupas cada palabra en tiempo lineal respecto a su longitud sin necesidad de ordenar caracteres ni comparar pares.',
    },
  ],
};
