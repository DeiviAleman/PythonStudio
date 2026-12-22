import { ModuleData } from '../../types/curriculum';

export const module1: ModuleData = {
  id: 'm1',
  number: 1,
  title: 'Pensamiento Computacional, Variables, Tipos y Memoria',
  shortTitle: 'Variables y Memoria',
  description:
    'Comprende cómo piensa un computador, cómo Python guarda referencias a objetos en memoria y cuándo una fórmula directa supera a un bucle.',
  estimatedMinutes: 30,
  widgetId: 'memory-map',
  keyTakeaways: [
    'En Python las variables son etiquetas (referencias) que apuntan a objetos en memoria, no cajas fijas.',
    'Int, float, str y bool son inmutables; cambiar una variable crea un objeto nuevo y reasigna la etiqueta.',
    'Las operaciones aritméticas puras (//, %, +, *) suelen resolverse en tiempo constante O(1).',
  ],
  theorySections: [
    {
      heading: '1. ¿Qué hace realmente un programa?',
      paragraphs: [
        'Todo programa sigue un ciclo simple: recibe una entrada, transforma los datos en memoria mediante reglas exactas y produce una salida. Programar bien no consiste solo en escribir código que funcione, sino en elegir la representación y los pasos que escalen mejor.',
        'Cuando asignas `x = 10` en Python, el intérprete crea un objeto entero `10` en memoria y enlaza el nombre `x` a esa dirección. Si luego haces `y = x`, ambas etiquetas apuntan al mismo objeto.',
      ],
      codeExample: {
        title: 'Referencias y tipos básicos',
        code: `precio = 120.5        # float (inmutable)\ncantidad = 3          # int (inmutable)\nproducto = "Teclado"  # str (inmutable)\ndisponible = True     # bool\n\ntotal = precio * cantidad\nprint(f"{producto}: \${total:.2f}")`,
        caption: 'Los f-strings permiten formatear valores con claridad y mejor rendimiento que concatenar con +.',
      },
      callout: {
        type: 'pitfall',
        title: 'Error común: división real vs división entera',
        text: 'En Python `7 / 2` devuelve `3.5` (float), mientras que `7 // 2` devuelve `3` (int) y `7 % 2` devuelve el residuo `1`. Para desglosar cantidades o índices usa siempre `//` y `%`.',
      },
    },
    {
      heading: '2. Inmutabilidad vs mutabilidad desde el día uno',
      paragraphs: [
        'Los tipos simples (`int`, `float`, `str`, `bool`, `tuple`) son inmutables: si haces `a = a + 1`, no modificas el número anterior; creas uno nuevo. En cambio, las listas y diccionarios son mutables: dos variables apuntando a la misma lista verán los mismos cambios.',
      ],
      codeExample: {
        title: 'Alias con objetos mutables',
        code: `a = [1, 2, 3]\nb = a          # misma referencia en memoria\nb.append(4)\nprint("a:", a) # [1, 2, 3, 4]\n\nc = a.copy()   # copia independiente\nc.append(5)\nprint("a tras copia:", a) # [1, 2, 3, 4]`,
      },
      callout: {
        type: 'tip',
        title: 'Regla de oro: piensa en O(1) antes de iterar',
        text: 'Antes de escribir un bucle para contar o restar paso a paso, pregúntate si la división entera (`//`), el módulo (`%`) o una fórmula algebraica resuelve lo mismo en un solo paso.',
      },
    },
  ],
  quiz: [
    {
      id: 'm1-q1',
      prompt: 'Si ejecutas el siguiente código, ¿qué imprimirá?',
      codeSnippet: 'x = [10, 20]\ny = x\ny.append(30)\nprint(x)',
      options: ['[10, 20]', '[10, 20, 30]', 'Error de tipo (TypeError)', 'None'],
      correctIndex: 1,
      explanation:
        'Las listas son mutables y `y = x` copia la referencia, no la lista. Al modificar `y`, también ves el cambio a través de `x`.',
    },
    {
      id: 'm1-q2',
      prompt: '¿Qué par de operadores obtiene el cociente entero y el resto de dividir 17 entre 5?',
      options: ['17 / 5 y 17 % 5', '17 // 5 y 17 % 5', '17 // 5 y 17 / 5', '17 ** 5 y 17 % 5'],
      correctIndex: 1,
      explanation: '`17 // 5` da `3` (cociente entero) y `17 % 5` da `2` (residuo).',
    },
    {
      id: 'm1-q3',
      prompt: '¿Cuál es la ventaja principal de `divmod(monto, 100)` frente a restar `100` dentro de un `while`?',
      options: [
        'Consume menos memoria que un número entero',
        'Permite usar números negativos',
        'Resuelve el cálculo en tiempo constante O(1) sin importar qué tan grande sea el monto',
        'Evita errores de sintaxis automáticamente',
      ],
      correctIndex: 2,
      explanation:
        'Restar en un bucle escala con el tamaño del monto (O(n)), mientras que la división entera y el módulo toman un número fijo de operaciones O(1).',
    },
  ],
  exercises: [
    {
      id: 'm1-e1',
      moduleId: 'm1',
      order: 1,
      title: 'Conversor de temperatura',
      difficulty: 'Básico',
      entryPoint: 'celsius_a_fahrenheit',
      kind: 'function',
      description:
        'Implementa la función `celsius_a_fahrenheit(celsius)` que convierta una temperatura en grados Celsius a Fahrenheit usando la fórmula `F = C * 9/5 + 32` y redondee el resultado a 2 decimales con `round(..., 2)`.',
      examples: [
        { input: 'celsius_a_fahrenheit(0)', output: '32.0' },
        { input: 'celsius_a_fahrenheit(100)', output: '212.0' },
        { input: 'celsius_a_fahrenheit(-40)', output: '-40.0', explanation: 'Es el único punto donde ambas escalas coinciden.' },
      ],
      constraints: ['-273.15 ≤ celsius ≤ 10000', 'Complejidad esperada: O(1) tiempo y O(1) espacio'],
      starterCode: `def celsius_a_fahrenheit(celsius):
    """Convierte grados Celsius a Fahrenheit redondeado a 2 decimales."""
    pass
`,
      tests: [
        { id: 't1', label: 'Punto de congelación', args: [0], expected: 32.0, floatTolerance: 0.01 },
        { id: 't2', label: 'Punto de ebullición', args: [100], expected: 212.0, floatTolerance: 0.01 },
        { id: 't3', label: 'Intersección -40', args: [-40], expected: -40.0, floatTolerance: 0.01 },
        { id: 't4', label: 'Temperatura corporal', args: [36.6], expected: 97.88, floatTolerance: 0.01, hidden: true },
        { id: 't5', label: 'Cero absoluto', args: [-273.15], expected: -459.67, floatTolerance: 0.01, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(1)',
        targetSpaceComplexity: 'O(1)',
        disallowLoop: true,
        strictComplexity: true,
        criteriaSummary: 'Cálculo aritmético directo en un solo paso O(1).',
      },
      hintApproach: 'Multiplica `celsius` por `9 / 5` y suma `32`. Luego aplica `round(resultado, 2)`.',
      hintOptimization: 'No uses ningún bucle ni condicional innecesario: es una expresión pura O(1).',
      optimalSolution: `def celsius_a_fahrenheit(celsius):
    """Convierte grados Celsius a Fahrenheit redondeado a 2 decimales."""
    return round(celsius * 9 / 5 + 32, 2)
`,
      optimalExplanation:
        'La conversión es una fórmula lineal pura. Ejecutarla directamente toma tiempo constante O(1) y no crea estructuras auxiliares.',
    },
    {
      id: 'm1-e2',
      moduleId: 'm1',
      order: 2,
      title: 'Normalizador de usuario',
      difficulty: 'Básico',
      entryPoint: 'normalizar_usuario',
      kind: 'function',
      description:
        'Dada una cadena `nombre`, devuelve un identificador de usuario limpio: elimina espacios al inicio y al final, convierte todo a minúsculas y reemplaza uno o más espacios consecutivos internos por un único guion bajo `_`.',
      examples: [
        { input: 'normalizar_usuario("  Ana   López  ")', output: '"ana_lópez"' },
        { input: 'normalizar_usuario("Python  Studio")', output: '"python_studio"' },
        { input: 'normalizar_usuario("   ")', output: '""' },
      ],
      constraints: ['`nombre` es un string de longitud 0 a 10⁵', 'Complejidad objetivo: O(n) tiempo'],
      starterCode: `def normalizar_usuario(nombre):
    """Limpia espacios extremos, pasa a minúsculas y une palabras con '_'."""
    pass
`,
      tests: [
        { id: 't1', label: 'Espacios múltiples', args: ['  Ana   López  '], expected: 'ana_lópez' },
        { id: 't2', label: 'Mayúsculas mixtas', args: ['Python  Studio'], expected: 'python_studio' },
        { id: 't3', label: 'Solo espacios', args: ['   '], expected: '' },
        { id: 't4', label: 'Tabs y saltos', args: ['  juan\t\tperez\n'], expected: 'juan_perez', hidden: true },
        { id: 't5', label: 'Una palabra', args: ['Admin'], expected: 'admin', hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(n)',
        disallowStringConcatInLoop: true,
        maxLoopDepth: 1,
        benchmarkCode: `def make_input(n):\n    return ("  " + "  ".join(["abc"] * n) + "  ",)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Usa split() + "_".join(...) para evitar concatenaciones cuadráticas O(n²).',
      },
      hintApproach: 'El método `str.split()` sin argumentos ya elimina espacios extremos y agrupa múltiples espacios/tabs.',
      hintOptimization: 'Combina `nombre.lower().split()` con `"_".join(...)` en lugar de concatenar carácter por carácter con `+=`.',
      optimalSolution: `def normalizar_usuario(nombre):
    """Limpia espacios extremos, pasa a minúsculas y une palabras con '_'."""
    return "_".join(nombre.lower().split())
`,
      optimalExplanation:
        '`.lower().split()` separa en una sola pasada y `"_".join(...)` reserva la memoria final exacta una sola vez, garantizando O(n) real.',
    },
    {
      id: 'm1-e3',
      moduleId: 'm1',
      order: 3,
      title: 'Desglose óptimo de billetes',
      difficulty: 'Intermedio',
      entryPoint: 'desglosar_billetes',
      kind: 'function',
      description:
        'Dado un monto entero no negativo `monto`, calcula la mínima cantidad de billetes de denominaciones `100, 50, 20, 10, 5, 1` necesaria para formarlo. Devuelve un diccionario con las claves `[100, 50, 20, 10, 5, 1]` y la cantidad de cada billete.',
      examples: [
        { input: 'desglosar_billetes(186)', output: '{100: 1, 50: 1, 20: 1, 10: 1, 5: 1, 1: 1}' },
        { input: 'desglosar_billetes(0)', output: '{100: 0, 50: 0, 20: 0, 10: 0, 5: 0, 1: 0}' },
      ],
      constraints: [
        '0 ≤ monto ≤ 10⁹',
        'Evita restar billetes uno a uno con un `while monto >= d`: eso tarda O(monto).',
        'Objetivo: O(1) usando `//` y `%` o `divmod`.',
      ],
      starterCode: `def desglosar_billetes(monto):
    """Retorna la cantidad mínima de billetes de 100, 50, 20, 10, 5 y 1."""
    denominaciones = (100, 50, 20, 10, 5, 1)
    pass
`,
      tests: [
        {
          id: 't1',
          label: 'Monto variado 186',
          args: [186],
          expected: { 100: 1, 50: 1, 20: 1, 10: 1, 5: 1, 1: 1 },
        },
        {
          id: 't2',
          label: 'Monto cero',
          args: [0],
          expected: { 100: 0, 50: 0, 20: 0, 10: 0, 5: 0, 1: 0 },
        },
        {
          id: 't3',
          label: 'Solo billetes de 100 y 20',
          args: [340],
          expected: { 100: 3, 50: 0, 20: 2, 10: 0, 5: 0, 1: 0 },
        },
        {
          id: 't4',
          label: 'Monto grande (escalado)',
          args: [100007],
          expected: { 100: 1000, 50: 0, 20: 0, 10: 0, 5: 1, 1: 2 },
          hidden: true,
        },
        {
          id: 't5',
          label: 'Solo monedas de 1',
          args: [4],
          expected: { 100: 0, 50: 0, 20: 0, 10: 0, 5: 0, 1: 4 },
          hidden: true,
        },
      ],
      optimality: {
        targetTimeComplexity: 'O(1)',
        targetSpaceComplexity: 'O(1)',
        maxLoopDepth: 1,
        strictComplexity: true,
        benchmarkCode: `def make_input(n):\n    return (n * 137 + 91,)`,
        benchmarkSizes: [100, 1000, 10000],
        criteriaSummary: 'Siempre realiza 6 pasos con divmod() sin importar si el monto es 50 o 100 millones.',
      },
      hintApproach: 'Recorre las 6 denominaciones de mayor a menor y calcula cuántos billetes caben en el monto restante.',
      hintOptimization: 'Usa `cantidad, monto = divmod(monto, denom)` en lugar de restar con un `while`. Así tu función corre siempre en O(1).',
      optimalSolution: `def desglosar_billetes(monto):
    """Retorna la cantidad mínima de billetes de 100, 50, 20, 10, 5 y 1."""
    denominaciones = (100, 50, 20, 10, 5, 1)
    resultado = {}
    restante = monto
    for denom in denominaciones:
        cantidad, restante = divmod(restante, denom)
        resultado[denom] = cantidad
    return resultado
`,
      optimalExplanation:
        'Como la tupla de denominaciones tiene tamaño fijo (6), el bucle siempre da exactamente 6 vueltas. Usando `divmod` (equivalente a `//` y `%`) el costo es O(1) incluso para montos gigantes.',
    },
  ],
};
