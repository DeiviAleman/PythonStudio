import { ModuleData } from '../../types/curriculum';

export const module2: ModuleData = {
  id: 'm2',
  number: 2,
  title: 'Lógica Booleana y Control de Flujo',
  shortTitle: 'Lógica y Flujo',
  description:
    'Domina tablas de verdad, evaluación en cortocircuito, cláusulas de guarda y decisiones claras sin anidación excesiva.',
  estimatedMinutes: 30,
  widgetId: 'truth-table',
  keyTakeaways: [
    'En Python `and` y `or` usan evaluación en cortocircuito: dejan de evaluar apenas se conoce el resultado.',
    'Las cláusulas de guarda (retornos tempranos) reducen la anidación y previenen errores.',
    'Aplica las leyes de De Morgan para simplificar condiciones compuestas.',
  ],
  theorySections: [
    {
      heading: '1. Verdad, falsedad y cortocircuito',
      paragraphs: [
        'Además de `True` y `False`, en Python casi cualquier valor tiene un sentido booleano (truthy/falsy). Son falsy: `0`, `0.0`, `""`, `[]`, `{}`, `set()` y `None`. Todo lo demás suele ser truthy.',
        'Los operadores `and` y `or` evalúan de izquierda a derecha y se detienen en cuanto el resultado está asegurado. Esto permite escribir condiciones seguras como `if lista and lista[0] > 0:`.',
      ],
      codeExample: {
        title: 'Cortocircuito seguro',
        code: `def primer_positivo(nums):
    # Si nums está vacía, Python NO evalúa nums[0] (evita IndexError)
    if nums and nums[0] > 0:
        return nums[0]
    return None

print(primer_positivo([]))       # None
print(primer_positivo([8, 2]))   # 8`,
      },
      callout: {
        type: 'pitfall',
        title: 'Error común: usar `=` en lugar de `==`',
        text: 'En condiciones, `=` intenta asignar y produce `SyntaxError`. Para comparar igualdad usa `==`, y para comparar identidad con `None` usa `is None`.',
      },
    },
    {
      heading: '2. Cláusulas de guarda (Guard Clauses)',
      paragraphs: [
        'En lugar de encerrar toda tu función dentro de 4 niveles de `if / else` anidados, valida primero los casos inválidos o especiales y haz `return` de inmediato. El "camino feliz" queda plano y fácil de leer.',
      ],
      codeExample: {
        title: 'Antes y después con guard clauses',
        code: `def calcular_descuento(monto, es_vip):
    if monto <= 0:
        return 0
    if es_vip:
        return round(monto * 0.20, 2)
    if monto >= 100:
        return round(monto * 0.10, 2)
    return 0`,
      },
      callout: {
        type: 'tip',
        title: 'Orden de ramas importa',
        text: 'Cuando uses `elif`, coloca primero las condiciones más específicas. Una condición demasiado amplia al inicio ocultará las ramas siguientes.',
      },
    },
  ],
  quiz: [
    {
      id: 'm2-q1',
      prompt: 'Según las leyes de De Morgan, ¿a qué equivale `not (A and B)`?',
      options: ['not A and not B', 'not A or not B', 'A or not B', 'not (A or B)'],
      correctIndex: 1,
      explanation: 'Negar una conjunción (`and`) convierte el operador en disyunción (`or`) negando ambos operandos: `(not A) or (not B)`.',
    },
    {
      id: 'm2-q2',
      prompt: '¿Por qué `if len(datos) > 0 and datos[0] == "ok":` no falla con una lista vacía?',
      options: [
        'Porque Python ignora los errores dentro de un if',
        'Por la evaluación en cortocircuito de `and`',
        'Porque `datos[0]` devuelve None cuando está vacía',
        'Porque `len([])` lanza un warning',
      ],
      correctIndex: 1,
      explanation: 'Al ser falsa la primera parte (`len(datos) > 0`), `and` no evalúa la segunda parte y evita el `IndexError`.',
    },
    {
      id: 'm2-q3',
      prompt: '¿Qué valor es "falsy" en Python?',
      options: ['"0"', '[0]', '""', '-1'],
      correctIndex: 2,
      explanation: 'Una cadena vacía `""` es falsy. En cambio, `"0"` tiene longitud 1, `[0]` tiene un elemento y `-1` es distinto de cero, por lo que son truthy.',
    },
  ],
  exercises: [
    {
      id: 'm2-e1',
      moduleId: 'm2',
      order: 1,
      title: 'Año bisiesto',
      difficulty: 'Básico',
      entryPoint: 'es_bisiesto',
      kind: 'function',
      description:
        'Determina si un año entero `anio` es bisiesto en el calendario gregoriano. Un año es bisiesto si es divisible por 4 y no por 100, o bien si es divisible por 400.',
      examples: [
        { input: 'es_bisiesto(2024)', output: 'True' },
        { input: 'es_bisiesto(1900)', output: 'False', explanation: 'Divisible por 100 pero no por 400.' },
        { input: 'es_bisiesto(2000)', output: 'True', explanation: 'Divisible por 400.' },
      ],
      constraints: ['1 ≤ anio ≤ 10000', 'Resuélvelo en una sola expresión booleana O(1).'],
      starterCode: `def es_bisiesto(anio):
    """Retorna True si el año es bisiesto, False en caso contrario."""
    pass
`,
      tests: [
        { id: 't1', label: 'Año divisible por 4', args: [2024], expected: true },
        { id: 't2', label: 'Siglo no bisiesto', args: [1900], expected: false },
        { id: 't3', label: 'Siglo bisiesto 2000', args: [2000], expected: true },
        { id: 't4', label: 'Año común 2023', args: [2023], expected: false, hidden: true },
        { id: 't5', label: 'Siglo 2100', args: [2100], expected: false, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(1)',
        targetSpaceComplexity: 'O(1)',
        disallowLoop: true,
        strictComplexity: true,
        criteriaSummary: 'Expresión booleana compuesta directa en O(1).',
      },
      hintApproach: 'Usa el operador módulo `%`: un número es divisible por `k` cuando `anio % k == 0`.',
      hintOptimization: 'Puedes retornar directamente la expresión booleana: `(anio % 4 == 0 and anio % 100 != 0) or (anio % 400 == 0)` sin `if ... return True else return False`.',
      optimalSolution: `def es_bisiesto(anio):
    """Retorna True si el año es bisiesto, False en caso contrario."""
    return (anio % 4 == 0 and anio % 100 != 0) or (anio % 400 == 0)
`,
      optimalExplanation:
        'Devolver la expresión booleana directamente evita ramificaciones redundantes y expresa la regla del calendario gregoriano de forma cristalina en O(1).',
    },
    {
      id: 'm2-e2',
      moduleId: 'm2',
      order: 2,
      title: 'Validador de contraseña en una pasada',
      difficulty: 'Intermedio',
      entryPoint: 'es_password_segura',
      kind: 'function',
      description:
        'Retorna `True` si la cadena `password` cumple todas las reglas: longitud mínima 8, al menos una letra mayúscula, al menos una letra minúscula, al menos un dígito y sin espacios.',
      examples: [
        { input: 'es_password_segura("PyStudio9")', output: 'True' },
        { input: 'es_password_segura("python99")', output: 'False', explanation: 'Falta mayúscula.' },
        { input: 'es_password_segura("Py 12345")', output: 'False', explanation: 'Contiene espacio.' },
      ],
      constraints: ['0 ≤ len(password) ≤ 10⁵', 'Recorre la cadena en O(n) con una sola pasada (y salida temprana cuando ya cumplas todo).'],
      starterCode: `def es_password_segura(password):
    """Valida longitud >= 8, mayúscula, minúscula, dígito y sin espacios."""
    pass
`,
      tests: [
        { id: 't1', label: 'Válida estándar', args: ['PyStudio9'], expected: true },
        { id: 't2', label: 'Sin mayúscula', args: ['python99'], expected: false },
        { id: 't3', label: 'Con espacio', args: ['Py 12345'], expected: false },
        { id: 't4', label: 'Muy corta', args: ['Ab1'], expected: false, hidden: true },
        { id: 't5', label: 'Sin dígito', args: ['PythonStudio'], expected: false, hidden: true },
        { id: 't6', label: 'Válida con símbolos', args: ['Segura!2026'], expected: true, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(n)',
        targetSpaceComplexity: 'O(1)',
        maxLoopDepth: 1,
        benchmarkCode: `def make_input(n):\n    return ("a" * n + "A1",)`,
        benchmarkSizes: [40, 160, 640],
        criteriaSummary: 'Una sola pasada con banderas booleanas y retorno anticipado ante espacios o longitud insuficiente.',
      },
      hintApproach: 'Primero descarta con una cláusula de guarda si `len(password) < 8`. Luego usa tres banderas: `tiene_may`, `tiene_min`, `tiene_dig`.',
      hintOptimization: 'Si detectas un espacio devuelve `False` de inmediato. Si las tres banderas ya son `True`, también puedes hacer `return True` antes de terminar el bucle.',
      optimalSolution: `def es_password_segura(password):
    """Valida longitud >= 8, mayúscula, minúscula, dígito y sin espacios."""
    if len(password) < 8:
        return False

    tiene_may = False
    tiene_min = False
    tiene_dig = False

    for ch in password:
        if ch.isspace():
            return False
        if ch.isupper():
            tiene_may = True
        elif ch.islower():
            tiene_min = True
        elif ch.isdigit():
            tiene_dig = True

    return tiene_may and tiene_min and tiene_dig
`,
      optimalExplanation:
        'A diferencia de hacer 4 llamadas separadas con `any(...)` que recorren el string varias veces, una sola pasada evalúa todo en O(n) con espacio O(1) y aborta al instante si aparece un espacio.',
    },
    {
      id: 'm2-e3',
      moduleId: 'm2',
      order: 3,
      title: 'Tarifa de envío con guard clauses',
      difficulty: 'Básico',
      entryPoint: 'calcular_envio',
      kind: 'function',
      description:
        'Calcula el costo de envío `calcular_envio(peso_kg, destino, es_premium)` siguiendo estas reglas en orden:\n- Si `peso_kg <= 0`, devuelve `0.0`.\n- Si `es_premium` es `True` y `destino == "nacional"`, el envío es gratis (`0.0`).\n- Si `destino == "nacional"`: costo base `5.0`, más `2.0` por cada kg adicional sobre 1 kg (usa `peso_kg - 1` si `peso_kg > 1`).\n- Si `destino == "internacional"`: costo base `15.0`, más `5.0` por kg completo/fraccional (`peso_kg * 5.0`), con 20% de descuento si `es_premium` es `True`.\n- Redondea el resultado final a 2 decimales.',
      examples: [
        { input: 'calcular_envio(3, "nacional", False)', output: '9.0' },
        { input: 'calcular_envio(4, "nacional", True)', output: '0.0' },
        { input: 'calcular_envio(2, "internacional", True)', output: '20.0' },
      ],
      constraints: ['destino será "nacional" o "internacional"', 'Complejidad esperada: O(1)'],
      starterCode: `def calcular_envio(peso_kg, destino, es_premium):
    """Calcula el costo de envío redondeado a 2 decimales."""
    pass
`,
      tests: [
        { id: 't1', label: 'Nacional estándar 3kg', args: [3, 'nacional', false], expected: 9.0, floatTolerance: 0.01 },
        { id: 't2', label: 'Nacional premium gratis', args: [4, 'nacional', true], expected: 0.0, floatTolerance: 0.01 },
        { id: 't3', label: 'Internacional premium 2kg', args: [2, 'internacional', true], expected: 20.0, floatTolerance: 0.01 },
        { id: 't4', label: 'Peso inválido 0', args: [0, 'internacional', false], expected: 0.0, floatTolerance: 0.01, hidden: true },
        { id: 't5', label: 'Nacional ligero 0.5kg', args: [0.5, 'nacional', false], expected: 5.0, floatTolerance: 0.01, hidden: true },
        { id: 't6', label: 'Internacional estándar 1.5kg', args: [1.5, 'internacional', false], expected: 22.5, floatTolerance: 0.01, hidden: true },
      ],
      optimality: {
        targetTimeComplexity: 'O(1)',
        targetSpaceComplexity: 'O(1)',
        disallowLoop: true,
        strictComplexity: true,
        criteriaSummary: 'Árbol plano de cláusulas de guarda en tiempo constante O(1).',
      },
      hintApproach: 'Descarta primero `peso_kg <= 0` y luego `destino == "nacional"`.',
      hintOptimization: 'Con `max(0, peso_kg - 1)` evitas un `if` adicional para paquetes nacionales de menos de 1 kg.',
      optimalSolution: `def calcular_envio(peso_kg, destino, es_premium):
    """Calcula el costo de envío redondeado a 2 decimales."""
    if peso_kg <= 0:
        return 0.0

    if destino == "nacional":
        if es_premium:
            return 0.0
        extra = max(0.0, peso_kg - 1.0)
        return round(5.0 + extra * 2.0, 2)

    costo = 15.0 + peso_kg * 5.0
    if es_premium:
        costo *= 0.8
    return round(costo, 2)
`,
      optimalExplanation:
        'Las cláusulas de guarda mantienen el código sin anidación profunda y garantizan un único cálculo aritmético O(1) por ruta.',
    },
  ],
};
