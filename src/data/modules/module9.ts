import { ModuleData } from '../../types/curriculum';

export const module9: ModuleData = {
  id: 'm9',
  number: 9,
  title: 'Entrevistas Técnicas y Resolución Bajo Presión',
  shortTitle: 'Entrevistas Técnicas',
  description:
    'Aplica todo lo aprendido en 4 preguntas clásicas de entrevistas técnicas reales: pilas, ventana deslizante dinámica, fusión de intervalos y prefijos/sufijos sin división.',
  estimatedMinutes: 50,
  widgetId: 'interview-checklist',
  keyTakeaways: [
    'Nunca empieces a codificar de inmediato: aclara restricciones, casos borde y acuerda la complejidad Big-O objetivo.',
    'Las pilas (LIFO), ventanas deslizantes dinámicas, ordenamiento previo y arreglos prefijo/sufijo resuelven la mayoría de entrevistas.',
    'Saber cuándo O(n log n) es óptimo (ej. intervalos desordenados) y evitar mutar entradas te distingue como candidato sólido.',
  ],
  theorySections: [
    {
      heading: '1. El método de 5 pasos en entrevistas técnicas',
      paragraphs: [
        'En una entrevista técnica no solo evalúan si tu código compila, sino **cómo razonas bajo presión**. Seguir una rutina clara evita bloquearte y comunica madurez técnica desde el primer minuto:',
        '1) **Aclara y pregunta por casos borde** (listas vacías, ceros, negativos, duplicados, orden). 2) **Verbaliza una solución de fuerza bruta** y su Big-O. 3) **Identifica el patrón óptimo** que elimina el trabajo repetido. 4) **Codifica limpio y modular** con nombres descriptivos. 5) **Haz una prueba de escritorio** con un caso normal y un caso borde antes de dar tu respuesta por terminada.',
      ],
      callout: {
        type: 'info',
        title: 'Hablar en voz alta es parte de la solución',
        text: 'Decir "una solución inicial con doble bucle sería O(n²); podemos bajarla a O(n) guardando la última posición vista en un dict" demuestra dominio inmediato de fundamentos.',
      },
    },
    {
      heading: '2. Los 4 patrones estrella en entrevistas reales',
      paragraphs: [
        'Los cuatro ejercicios de este módulo representan las familias más preguntadas en entrevistas junior y semi-senior:',
        '• **Pila (LIFO):** ideal cuando lo último que abres debe ser lo primero que cierras (paréntesis, etiquetas HTML, deshacer acciones).\n• **Ventana Deslizante Dinámica + Hash Map:** encuentra la subcadena o subarreglo más largo que cumpla una condición en una sola pasada O(n).\n• **Fusión de Intervalos:** ordenar primero por inicio en O(n log n) convierte un problema caótico en una única pasada lineal O(n).\n• **Prefijos y Sufijos:** descompone el cálculo "todo excepto yo" en dos pasadas O(n) sin usar división ni memoria extra innecesaria.',
      ],
      codeExample: {
        title: 'Plantilla mental: Ventana deslizante dinámica',
        code: `def ventana_dinamica(texto):
    vistos = {}
    izq = 0
    mejor = 0
    for der, ch in enumerate(texto):
        if ch in vistos and vistos[ch] >= izq:
            izq = vistos[ch] + 1
        vistos[ch] = der
        mejor = max(mejor, der - izq + 1)
    return mejor

print(ventana_dinamica("abcabcbb"))  # 3`,
        caption: 'La condición `vistos[ch] >= izq` evita que el puntero izquierdo retroceda por error.',
      },
    },
    {
      heading: '3. Errores típicos que cuestan una entrevista',
      paragraphs: [
        'Muchos candidatos con buena lógica fallan por detalles evitables: olvidar entradas vacías (`[]` o `""`), no contemplar ceros o números negativos, mutar la lista original recibida por parámetro sin avisar, o intentar forzar O(n) cuando el ordenamiento previo O(n log n) es el límite natural del problema.',
      ],
      callout: {
        type: 'pitfall',
        title: 'Cuidado con la división en arreglos con ceros',
        text: 'En el clásico "Producto excepto sí mismo", dividir el producto total entre `nums[i]` parece rápido, pero rompe la restricción de entrevista y falla cuando hay uno o más ceros.',
      },
    },
  ],
  quiz: [
    {
      id: 'm9-q1',
      prompt: '¿Qué estructura de datos es ideal para validar que `([{}])` esté correctamente balanceado y anidado?',
      options: ['Cola (FIFO)', 'Pila (LIFO)', 'Conjunto (set)', 'Tupla ordenada'],
      correctIndex: 1,
      explanation:
        'En una pila (LIFO), el último símbolo de apertura agregado es el primero que debe coincidir al encontrar un símbolo de cierre.',
    },
    {
      id: 'm9-q2',
      prompt: '¿Qué técnica resuelve en O(n) la subcadena más larga sin caracteres repetidos?',
      options: [
        'Doble bucle probando cada par de índices (i, j)',
        'Ordenar los caracteres alfabéticamente',
        'Ventana deslizante dinámica + diccionario de últimas posiciones',
        'Recursión sin memoización',
      ],
      correctIndex: 2,
      explanation:
        'Guardar el último índice de cada carácter en un dict permite mover el borde izquierdo de la ventana en O(1) y recorrer el string una sola vez.',
    },
    {
      id: 'm9-q3',
      prompt: 'Para fusionar una lista desordenada de intervalos `[inicio, fin]`, ¿cuál es el primer paso óptimo?',
      options: [
        'Comparar cada intervalo contra todos los demás en O(n²)',
        'Ordenar los intervalos por su valor de inicio en O(n log n)',
        'Convertir cada intervalo en un set de números',
        'Eliminar los intervalos más cortos',
      ],
      correctIndex: 1,
      explanation:
        'Al ordenar por inicio, cualquier intervalo solapado estará necesariamente adyacente al último intervalo fusionado, permitiendo resolverlo en una sola pasada O(n) después del sort.',
    },
    {
      id: 'm9-q4',
      prompt: '¿Qué deberías hacer PRIMERO cuando un entrevistador te plantea un problema de código?',
      options: [
        'Escribir el código más corto posible en silencio',
        'Aclarar restricciones, casos borde y acordar la complejidad objetivo',
        'Optimizar con trucos de bits antes de entender el problema',
        'Pedir inmediatamente la solución óptima',
      ],
      correctIndex: 1,
      explanation:
        'Alinear supuestos, casos borde y Big-O antes de codificar ahorra tiempo, evita errores tontos y demuestra comunicación de ingeniería.',
    },
  ],
  exercises: [
    {
      id: 'm9-e1',
      moduleId: 'm9',
      order: 1,
      title: 'Paréntesis y corchetes balanceados',
      difficulty: 'Intermedio',
      entryPoint: 'es_balanceado',
      kind: 'function',
      description:
        'Pregunta clásica de entrevista: dada una cadena `cadena` que contiene solo los caracteres `()[]{}`, determina si está **válidamente balanceada**.\n\nUna cadena es válida si:\n- Cada símbolo de apertura se cierra con el mismo tipo de símbolo.\n- Los símbolos se cierran en el orden correcto (no cruzados como `"([)]"`).',
      examples: [
        { input: 'es_balanceado("({[]})")', output: 'True' },
        { input: 'es_balanceado("([)]")', output: 'False', explanation: 'Se cierra ")" antes de "]".' },
        { input: 'es_balanceado("]")', output: 'False', explanation: 'Cierre sin apertura previa.' },
      ],
      constraints: ['0 ≤ len(cadena) ≤ 10⁵', 'Objetivo: O(n) tiempo y O(n) espacio usando una pila'],
      starterCode: `def es_balanceado(cadena):
    """Retorna True si (), [] y {} están correctamente balanceados."""
    pass
`,
      tests: [
        { id: 't1', label: 'Anidación válida', args: ['({[]})'], expected: true },
        { id: 't2', label: 'Orden cruzado', args: ['([)]'], expected: false },
        { id: 't3', label: 'Cierre sin apertura', args: [']'], expected: false },
        { id: 't4', label: 'Cadena vacía', args: [''], expected: true, hidden: true },
        { id: 't5', label: 'Solo aperturas', args: ['(([['], expected: false, hidden: true },
        { id: 't6', label: 'Secuencia compuesta', args: ['()[]{[()]}'], expected: true, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(n)',
        maxLoopDepth: 1,
        benchmarkCode: `def make_input(n):\n    return ("(" * n + ")" * n,)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Una sola pasada con pila (lista usando append/pop) y diccionario de pares en O(n).',
      },
      hintApproach: 'Usa una lista `pila = []` y un diccionario `pares = {")": "(", "]": "[", "}": "{"}`.',
      hintOptimization: 'Al ver un símbolo de cierre, verifica `if not pila or pila.pop() != pares[ch]: return False`. Al final retorna `not pila`.',
      optimalSolution: `def es_balanceado(cadena):
    """Retorna True si (), [] y {} están correctamente balanceados."""
    pares = {")": "(", "]": "[", "}": "{"}
    pila = []
    for ch in cadena:
        if ch in pares:
            if not pila or pila.pop() != pares[ch]:
                return False
        else:
            pila.append(ch)
    return len(pila) == 0
`,
      optimalExplanation:
        'Una pila garantiza el orden LIFO en O(1) por operación. Comparado con hacer `replace("()", "")` en un bucle (O(n²)), esta solución procesa cada carácter exactamente una vez en O(n).',
    },
    {
      id: 'm9-e2',
      moduleId: 'm9',
      order: 2,
      title: 'Subcadena más larga sin repetidos',
      difficulty: 'Reto',
      entryPoint: 'subcadena_sin_repetidos',
      kind: 'function',
      description:
        'Una de las preguntas más frecuentes en entrevistas (tipo LeetCode #3): dada una cadena `texto`, devuelve la longitud de la **subcadena contigua** más larga que no contenga ningún carácter repetido.\n\n**Objetivo:** resuélvelo en una sola pasada O(n) con ventana deslizante y un diccionario.',
      examples: [
        { input: 'subcadena_sin_repetidos("abcabcbb")', output: '3', explanation: '"abc"' },
        { input: 'subcadena_sin_repetidos("bbbbb")', output: '1', explanation: '"b"' },
        { input: 'subcadena_sin_repetidos("pwwkew")', output: '3', explanation: '"wke"' },
      ],
      constraints: ['0 ≤ len(texto) ≤ 10⁵', 'Evita doble bucle O(n²)', 'Objetivo: O(n) tiempo'],
      starterCode: `def subcadena_sin_repetidos(texto):
    """Retorna la longitud máxima de una subcadena sin caracteres repetidos."""
    pass
`,
      tests: [
        { id: 't1', label: 'Clásico abcabcbb', args: ['abcabcbb'], expected: 3 },
        { id: 't2', label: 'Todos iguales', args: ['bbbbb'], expected: 1 },
        { id: 't3', label: 'Caso pwwkew', args: ['pwwkew'], expected: 3 },
        { id: 't4', label: 'Cadena vacía', args: [''], expected: 0, hidden: true },
        { id: 't5', label: 'Caso borde abba', args: ['abba'], expected: 2, hidden: true },
        { id: 't6', label: 'Todos únicos', args: ['abcdef'], expected: 6, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(n)',
        maxLoopDepth: 1,
        customChecks: ['require_hash_structure'],
        benchmarkCode: `def make_input(n):\n    return ("".join(chr(256 + i) for i in range(n)),)`,
        benchmarkSizes: [30, 120, 480],
        criteriaSummary: 'Ventana deslizante dinámica con diccionario de última posición en O(n).',
      },
      hintApproach: 'Mantén una ventana `[izq, der]` y un diccionario `ultimo = {}` que recuerde el último índice visto de cada carácter.',
      hintOptimization: 'Cuando `ch` ya esté en `ultimo` y `ultimo[ch] >= izq`, salta `izq = ultimo[ch] + 1` (sin retroceder nunca `izq`).',
      optimalSolution: `def subcadena_sin_repetidos(texto):
    """Retorna la longitud máxima de una subcadena sin caracteres repetidos."""
    ultimo = {}
    izq = 0
    mejor = 0
    for der, ch in enumerate(texto):
        if ch in ultimo and ultimo[ch] >= izq:
            izq = ultimo[ch] + 1
        ultimo[ch] = der
        longitud = der - izq + 1
        if longitud > mejor:
            mejor = longitud
    return mejor
`,
      optimalExplanation:
        'Cada índice avanza una sola vez hacia la derecha (O(n) total) y el caso borde `"abba"` queda cubierto al comprobar `ultimo[ch] >= izq`.',
    },
    {
      id: 'm9-e3',
      moduleId: 'm9',
      order: 3,
      title: 'Fusionar intervalos solapados',
      difficulty: 'Intermedio',
      entryPoint: 'fusionar_intervalos',
      kind: 'function',
      description:
        'Dada una lista de intervalos `[inicio, fin]` (posiblemente desordenados), fusiona todos los intervalos que se solapen o se toquen en el borde y devuelve la nueva lista ordenada de forma ascendente.\n\n*Buena práctica de entrevista:* no mutes las sublistas originales recibidas en la entrada.',
      examples: [
        { input: 'fusionar_intervalos([[1, 3], [2, 6], [8, 10], [15, 18]])', output: '[[1, 6], [8, 10], [15, 18]]' },
        { input: 'fusionar_intervalos([[1, 4], [4, 5]])', output: '[[1, 5]]', explanation: 'Se tocan en 4.' },
      ],
      constraints: ['0 ≤ len(intervalos) ≤ 10⁵', 'Objetivo: O(n log n) tiempo (ordenamiento + una pasada lineal)'],
      starterCode: `def fusionar_intervalos(intervalos):
    """Fusiona intervalos solapados o adyacentes y los retorna ordenados."""
    pass
`,
      tests: [
        {
          id: 't1',
          label: 'Solapamientos clásicos',
          args: [[[1, 3], [2, 6], [8, 10], [15, 18]]],
          expected: [[1, 6], [8, 10], [15, 18]],
        },
        {
          id: 't2',
          label: 'Se tocan en el borde',
          args: [[[1, 4], [4, 5]]],
          expected: [[1, 5]],
        },
        {
          id: 't3',
          label: 'Desordenados',
          args: [[[8, 10], [1, 3], [2, 5]]],
          expected: [[1, 5], [8, 10]],
        },
        { id: 't4', label: 'Lista vacía', args: [[]], expected: [], hidden: true },
        { id: 't5', label: 'Un intervalo', args: [[[5, 9]]], expected: [[5, 9]], hidden: true },
        {
          id: 't6',
          label: 'Intervalo contenido',
          args: [[[1, 10], [2, 5], [6, 7]]],
          expected: [[1, 10]],
          hidden: true,
        },
      ],
      optimality: {
        targetTimeComplexity: 'O(n log n)',
        targetSpaceComplexity: 'O(n)',
        maxLoopDepth: 1,
        benchmarkCode: `def make_input(n):\n    return ([[(n - i) * 2, (n - i) * 2 + 1] for i in range(n)],)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Ordenar por inicio en O(n log n) y fusionar en una única pasada O(n).',
      },
      hintApproach: 'Si la lista está vacía, retorna `[]`. Luego ordena con `ordenados = sorted(intervalos, key=lambda it: it[0])`.',
      hintOptimization: 'Copia el primero `[ordenados[0][0], ordenados[0][1]]` en `resultado`. Para cada siguiente `[ini, fin]`, si `ini <= resultado[-1][1]`, actualiza el fin con `max(resultado[-1][1], fin)`.',
      optimalSolution: `def fusionar_intervalos(intervalos):
    """Fusiona intervalos solapados o adyacentes y los retorna ordenados."""
    if not intervalos:
        return []

    ordenados = sorted(intervalos, key=lambda it: it[0])
    resultado = [[ordenados[0][0], ordenados[0][1]]]

    for ini, fin in ordenados[1:]:
        ultimo = resultado[-1]
        if ini <= ultimo[1]:
            if fin > ultimo[1]:
                ultimo[1] = fin
        else:
            resultado.append([ini, fin])

    return resultado
`,
      optimalExplanation:
        'Ordenar por el inicio (`O(n log n)`) permite decidir en `O(1)` si el intervalo actual se fusiona con el último agregado, sin modificar los datos originales de entrada.',
    },
    {
      id: 'm9-e4',
      moduleId: 'm9',
      order: 4,
      title: 'Producto del arreglo excepto sí mismo',
      difficulty: 'Reto',
      entryPoint: 'producto_excepto_si_mismo',
      kind: 'function',
      description:
        'Pregunta famosa de entrevista: dada una lista de enteros `nums`, devuelve una nueva lista `res` donde `res[i]` es igual al producto de todos los elementos de `nums` **excepto `nums[i]`**.\n\n**Reglas estrictas:**\n- Complejidad **O(n)** tiempo (no uses doble bucle).\n- **Prohibido usar división** (`/` o `//`). Tu código debe funcionar incluso cuando haya uno o varios ceros.',
      examples: [
        { input: 'producto_excepto_si_mismo([1, 2, 3, 4])', output: '[24, 12, 8, 6]' },
        { input: 'producto_excepto_si_mismo([-1, 1, 0, -3, 3])', output: '[0, 0, 9, 0, 0]' },
      ],
      constraints: ['2 ≤ len(nums) ≤ 10⁵', 'Sin operador / ni //', 'Objetivo: O(n) tiempo y O(1) espacio auxiliar'],
      starterCode: `def producto_excepto_si_mismo(nums):
    """Retorna res[i] = producto de todos los elementos excepto nums[i], sin dividir."""
    pass
`,
      tests: [
        { id: 't1', label: 'Enteros positivos', args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
        { id: 't2', label: 'Con un cero y negativos', args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
        { id: 't3', label: 'Con dos ceros', args: [[0, 0, 5]], expected: [0, 0, 0] },
        { id: 't4', label: 'Dos elementos', args: [[3, 7]], expected: [7, 3], hidden: true },
        { id: 't5', label: 'Con unos y negativos', args: [[-2, 1, -3, 1]], expected: [-3, 6, -2, 6], hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(1)',
        maxLoopDepth: 1,
        customChecks: ['no_division_operator'],
        benchmarkCode: `def make_input(n):\n    return ([((i % 5) + 1) for i in range(n)],)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Dos pasadas O(n) acumulando prefijo (izq→der) y sufijo (der→izq) sin división.',
      },
      hintApproach: 'El producto excepto `nums[i]` es `(producto de todo a su izquierda) * (producto de todo a su derecha)`.',
      hintOptimization: 'Primero llena `res[i]` con el producto prefijo acumulado de izquierda a derecha. Luego recorre de derecha a izquierda multiplicando por un acumulador `sufijo`.',
      optimalSolution: `def producto_excepto_si_mismo(nums):
    """Retorna res[i] = producto de todos los elementos excepto nums[i], sin dividir."""
    n = len(nums)
    res = [1] * n

    prefijo = 1
    for i in range(n):
        res[i] = prefijo
        prefijo *= nums[i]

    sufijo = 1
    for i in range(n - 1, -1, -1):
        res[i] *= sufijo
        sufijo *= nums[i]

    return res
`,
      optimalExplanation:
        'Al separar el producto en prefijo y sufijo en dos recorridos lineales, logras O(n) tiempo, O(1) espacio auxiliar (sin contar la lista de salida), evitas la división y manejas ceros automáticamente.',
    },
  ],
};
