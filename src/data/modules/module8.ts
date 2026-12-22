import { ModuleData } from '../../types/curriculum';

export const module8: ModuleData = {
  id: 'm8',
  number: 8,
  title: 'POO, Modelado Limpio y Manejo de Errores',
  shortTitle: 'POO y Errores',
  description:
    'Modela estado e invariantes con clases en Python, protege tus métodos con excepciones claras (`ValueError`) y diseña estructuras con operaciones O(1).',
  estimatedMinutes: 40,
  widgetId: 'oop-inspector',
  keyTakeaways: [
    'Una buena clase protege sus invariantes: nunca debería quedar en un estado inválido (como saldo negativo).',
    'Usa excepciones específicas (`raise ValueError(...)`) en vez de fallar en silencio o capturar `except:` genérico.',
    'Una pila auxiliar sincronizada convierte `MinStack.get_min()` de O(n) a O(1).',
  ],
  theorySections: [
    {
      heading: '1. Clases, `self` e invariantes',
      paragraphs: [
        'La Programación Orientada a Objetos (POO) agrupa datos y las operaciones válidas sobre ellos dentro de una misma clase. El método `__init__` inicializa el estado de cada instancia usando `self`.',
        'El principio más importante al diseñar una clase es **mantener sus invariantes**: si una cuenta bancaria no puede tener saldo negativo, valida tanto en el constructor como en `retirar()` lanzando `ValueError`.',
      ],
      codeExample: {
        title: 'Clase con invariante protegido',
        code: `class ContadorLimitado:
    def __init__(self, limite):
        if limite <= 0:
            raise ValueError("El límite debe ser positivo")
        self.limite = limite
        self.valor = 0

    def incrementar(self):
        if self.valor >= self.limite:
            raise ValueError("Se alcanzó el límite máximo")
        self.valor += 1`,
      },
      callout: {
        type: 'pitfall',
        title: 'Error común: usar `except:` desnudo',
        text: 'Nunca escribas `except:` sin especificar el tipo de excepción. Captura siempre errores concretos (`except ValueError:`) para no esconder bugs reales.',
      },
    },
    {
      heading: '2. Rendimiento en métodos de una clase',
      paragraphs: [
        'Cuando diseñes una estructura como `MinStack` o `AgendaContactos`, piensa en el costo de cada método individual. Usar `min(self.datos)` en `get_min()` recorre toda la pila (O(n)), mientras que mantener una pila paralela de mínimos garantiza `push`, `pop`, `top` y `get_min` en **O(1)**.',
      ],
    },
  ],
  quiz: [
    {
      id: 'm8-q1',
      prompt: '¿Qué parámetro recibe siempre como primer argumento un método de instancia en Python?',
      options: ['this', 'self', 'cls', 'instance'],
      correctIndex: 1,
      explanation: 'Por convención universal en Python, el primer parámetro de un método de instancia es `self`, que referencia al objeto actual.',
    },
    {
      id: 'm8-q2',
      prompt: '¿Cuál es la mejor forma de reaccionar si intentan depositar un monto negativo en `CuentaBancaria`?',
      options: [
        'Sumarlo igualmente',
        'Imprimir un mensaje y seguir',
        'Lanzar una excepción explícita con raise ValueError(...)',
        'Usar except: pass',
      ],
      correctIndex: 2,
      explanation: 'Lanzar `ValueError` impide corromper el estado interno y permite que el código llamador maneje el error de forma limpia.',
    },
    {
      id: 'm8-q3',
      prompt: 'En `MinStack`, ¿cómo se logra que `get_min()` cueste O(1) en lugar de O(n)?',
      options: [
        'Ordenando la pila en cada push',
        'Manteniendo una segunda pila sincronizada con el mínimo hasta ese nivel',
        'Usando min(self.pila)',
        'Guardando solo un número entero global',
      ],
      correctIndex: 1,
      explanation: 'Un solo entero se pierde al hacer `pop()`; una pila auxiliar de mínimos recuerda el mínimo anterior en O(1).',
    },
  ],
  exercises: [
    {
      id: 'm8-e1',
      moduleId: 'm8',
      order: 1,
      title: 'CuentaBancaria con invariantes',
      difficulty: 'Básico',
      entryPoint: 'CuentaBancaria',
      kind: 'class',
      description:
        'Implementa la clase `CuentaBancaria(titular, saldo_inicial=0)` con:\n- Valida que `saldo_inicial >= 0` (si no, `raise ValueError`).\n- Método `depositar(monto)`: suma al saldo; si `monto <= 0`, `raise ValueError`.\n- Método `retirar(monto)`: resta del saldo; si `monto <= 0` o `monto > self.saldo`, `raise ValueError`.\n- Método `obtener_saldo()`: retorna el saldo actual.\n\n**Objetivo:** todas las operaciones en O(1).',
      examples: [
        { input: 'c = CuentaBancaria("Ana", 100); c.depositar(50); c.retirar(30); c.obtener_saldo()', output: '120' },
        { input: 'c.retirar(500)', output: 'raise ValueError(...)' },
      ],
      constraints: ['Lanza ValueError ante montos inválidos o fondos insuficientes', 'Todas las operaciones en O(1)'],
      starterCode: `class CuentaBancaria:
    def __init__(self, titular, saldo_inicial=0):
        pass

    def depositar(self, monto):
        pass

    def retirar(self, monto):
        pass

    def obtener_saldo(self):
        pass
`,
      tests: [],
      testScript: `
results = []
def _check(tid, label, hidden, fn):
    try:
        ok, exp, act = fn()
        results.append({'id': tid, 'label': label, 'hidden': hidden, 'passed': ok, 'argsDisplay': label, 'expectedDisplay': exp, 'actualDisplay': act})
    except Exception as e:
        results.append({'id': tid, 'label': label, 'hidden': hidden, 'passed': False, 'argsDisplay': label, 'expectedDisplay': 'Sin error', 'actualDisplay': f'{type(e).__name__}: {e}'})

def t1():
    c = CuentaBancaria('Ana', 100)
    c.depositar(50)
    c.retirar(30)
    s = c.obtener_saldo()
    return (s == 120, '120', str(s))

def t2():
    c = CuentaBancaria('Luis', 50)
    try:
        c.retirar(100)
        return (False, 'ValueError', 'No lanzó error')
    except ValueError:
        return (c.obtener_saldo() == 50, 'ValueError (saldo intacto=50)', f'ValueError (saldo={c.obtener_saldo()})')

def t3():
    c = CuentaBancaria('Eva', 20)
    try:
        c.depositar(-10)
        return (False, 'ValueError', 'No lanzó error')
    except ValueError:
        return (True, 'ValueError', 'ValueError')

def t4():
    try:
        CuentaBancaria('X', -5)
        return (False, 'ValueError', 'No lanzó error')
    except ValueError:
        return (True, 'ValueError', 'ValueError')

def t5():
    c = CuentaBancaria('Sol')
    c.depositar(25)
    c.retirar(25)
    return (c.obtener_saldo() == 0, '0', str(c.obtener_saldo()))

_check('t1', 'Depósito y retiro válidos', False, t1)
_check('t2', 'Retiro sin fondos lanza ValueError', False, t2)
_check('t3', 'Depósito negativo lanza ValueError', False, t3)
_check('t4', 'Saldo inicial negativo lanza ValueError', True, t4)
_check('t5', 'Saldo por defecto 0 y vaciado exacto', True, t5)
`,
      optimality: {
        targetTimeComplexity: 'O(1)',
        targetSpaceComplexity: 'O(1)',
        disallowLoop: true,
        customChecks: ['require_value_error_guard'],
        criteriaSummary: 'Validaciones explícitas con ValueError y operaciones en O(1).',
      },
      hintApproach: 'Guarda `self.titular = titular` y `self.saldo = saldo_inicial` después de validar que `saldo_inicial >= 0`.',
      hintOptimization: 'Usa `raise ValueError("...")` al inicio de cada método como cláusula de guarda antes de modificar `self.saldo`.',
      optimalSolution: `class CuentaBancaria:
    def __init__(self, titular, saldo_inicial=0):
        if saldo_inicial < 0:
            raise ValueError("El saldo inicial no puede ser negativo")
        self.titular = titular
        self.saldo = saldo_inicial

    def depositar(self, monto):
        if monto <= 0:
            raise ValueError("El depósito debe ser mayor que cero")
        self.saldo += monto

    def retirar(self, monto):
        if monto <= 0:
            raise ValueError("El retiro debe ser mayor que cero")
        if monto > self.saldo:
            raise ValueError("Fondos insuficientes")
        self.saldo -= monto

    def obtener_saldo(self):
        return self.saldo
`,
      optimalExplanation:
        'Cada método protege los invariantes de la cuenta antes de mutar el estado y se ejecuta en tiempo constante O(1).',
    },
    {
      id: 'm8-e2',
      moduleId: 'm8',
      order: 2,
      title: 'MinStack (mínimo en O(1))',
      difficulty: 'Reto',
      entryPoint: 'MinStack',
      kind: 'class',
      description:
        'Diseña la clase `MinStack` que soporte estas 4 operaciones **todas en O(1)**:\n- `push(val)`: inserta un entero en la pila.\n- `pop()`: elimina y retorna el elemento superior (si está vacía, `raise IndexError`).\n- `top()`: retorna el elemento superior sin eliminarlo (si está vacía, `raise IndexError`).\n- `get_min()`: retorna el valor mínimo actual en la pila **sin usar `min()`** (si está vacía, `raise IndexError`).',
      examples: [
        { input: 's = MinStack(); s.push(-2); s.push(0); s.push(-3); s.get_min()', output: '-3' },
        { input: 's.pop(); s.get_min()', output: '-2' },
      ],
      constraints: ['No uses `min()` en `get_min()`: costaría O(n).', 'Todas las operaciones en O(1)'],
      starterCode: `class MinStack:
    def __init__(self):
        pass

    def push(self, val):
        pass

    def pop(self):
        pass

    def top(self):
        pass

    def get_min(self):
        pass
`,
      tests: [],
      testScript: `
results = []
def _check(tid, label, hidden, fn):
    try:
        ok, exp, act = fn()
        results.append({'id': tid, 'label': label, 'hidden': hidden, 'passed': ok, 'argsDisplay': label, 'expectedDisplay': exp, 'actualDisplay': act})
    except Exception as e:
        results.append({'id': tid, 'label': label, 'hidden': hidden, 'passed': False, 'argsDisplay': label, 'expectedDisplay': 'Sin error', 'actualDisplay': f'{type(e).__name__}: {e}'})

def t1():
    s = MinStack()
    s.push(-2); s.push(0); s.push(-3)
    m1 = s.get_min()
    popped = s.pop()
    t = s.top()
    m2 = s.get_min()
    ok = (m1 == -3 and popped == -3 and t == 0 and m2 == -2)
    return (ok, 'min=-3, pop=-3, top=0, min=-2', f'min={m1}, pop={popped}, top={t}, min={m2}')

def t2():
    s = MinStack()
    s.push(2); s.push(2); s.push(1); s.push(1)
    s.pop()
    m1 = s.get_min()
    s.pop()
    m2 = s.get_min()
    return (m1 == 1 and m2 == 2, '1, luego 2', f'{m1}, luego {m2}')

def t3():
    s = MinStack()
    try:
        s.get_min()
        return (False, 'IndexError', 'No lanzó error')
    except IndexError:
        return (True, 'IndexError', 'IndexError')

def t4():
    s = MinStack()
    for x in [10, 5, 7, 3, 9]:
        s.push(x)
    s.pop(); s.pop()
    return (s.get_min() == 5 and s.top() == 7, 'min=5, top=7', f'min={s.get_min()}, top={s.top()}')

_check('t1', 'Push, get_min, pop, top', False, t1)
_check('t2', 'Mínimos duplicados', False, t2)
_check('t3', 'Pila vacía lanza IndexError', False, t3)
_check('t4', 'Secuencia variada', True, t4)
`,
      optimality: {
        targetTimeComplexity: 'O(1)',
        targetSpaceComplexity: 'O(n)',
        disallowLoop: true,
        customChecks: ['no_min_builtin_in_class'],
        criteriaSummary: 'Pila auxiliar de mínimos para garantizar get_min() en O(1) sin usar min().',
      },
      hintApproach: 'Mantén `self.datos = []` y `self.minimos = []`.',
      hintOptimization: 'Al hacer `push(val)`, añade `val` a `self.minimos` si está vacía o si `val <= self.minimos[-1]`. Al hacer `pop()`, si el valor que sale es igual a `self.minimos[-1]`, haz `self.minimos.pop()`.',
      optimalSolution: `class MinStack:
    def __init__(self):
        self.datos = []
        self.minimos = []

    def push(self, val):
        self.datos.append(val)
        if not self.minimos or val <= self.minimos[-1]:
            self.minimos.append(val)

    def pop(self):
        if not self.datos:
            raise IndexError("La pila está vacía")
        val = self.datos.pop()
        if val == self.minimos[-1]:
            self.minimos.pop()
        return val

    def top(self):
        if not self.datos:
            raise IndexError("La pila está vacía")
        return self.datos[-1]

    def get_min(self):
        if not self.minimos:
            raise IndexError("La pila está vacía")
        return self.minimos[-1]
`,
      optimalExplanation:
        'Mantener `self.minimos` sincronizada (nota el `<=` para manejar duplicados del mínimo) logra que los 4 métodos funcionen siempre en tiempo O(1).',
    },
    {
      id: 'm8-e3',
      moduleId: 'm8',
      order: 3,
      title: 'AgendaContactos O(1)',
      difficulty: 'Básico',
      entryPoint: 'AgendaContactos',
      kind: 'class',
      description:
        'Implementa la clase `AgendaContactos` respaldada por un diccionario (`dict`) para que todas las consultas sean O(1):\n- `agregar(nombre, telefono)`: guarda o actualiza el contacto (ignora espacios extremos en `nombre`).\n- `buscar(nombre)`: retorna el teléfono o `None` si no existe.\n- `eliminar(nombre)`: elimina el contacto y retorna `True` si existía, o `False` si no estaba.\n- `total()`: retorna la cantidad de contactos.',
      examples: [
        { input: 'a = AgendaContactos(); a.agregar("Ana", "555-123"); a.buscar("Ana")', output: '"555-123"' },
        { input: 'a.eliminar("NoExiste")', output: 'False' },
      ],
      constraints: ['Usa un dict internamente (no una lista de tuplas)', 'Todas las operaciones en O(1) promedio'],
      starterCode: `class AgendaContactos:
    def __init__(self):
        pass

    def agregar(self, nombre, telefono):
        pass

    def buscar(self, nombre):
        pass

    def eliminar(self, nombre):
        pass

    def total(self):
        pass
`,
      tests: [],
      testScript: `
results = []
def _check(tid, label, hidden, fn):
    try:
        ok, exp, act = fn()
        results.append({'id': tid, 'label': label, 'hidden': hidden, 'passed': ok, 'argsDisplay': label, 'expectedDisplay': exp, 'actualDisplay': act})
    except Exception as e:
        results.append({'id': tid, 'label': label, 'hidden': hidden, 'passed': False, 'argsDisplay': label, 'expectedDisplay': 'Sin error', 'actualDisplay': f'{type(e).__name__}: {e}'})

def t1():
    a = AgendaContactos()
    a.agregar('  Ana  ', '555-123')
    return (a.buscar('Ana') == '555-123' and a.total() == 1, '555-123, total=1', f"{a.buscar('Ana')}, total={a.total()}")

def t2():
    a = AgendaContactos()
    a.agregar('Luis', '111')
    a.agregar('Luis', '222')
    return (a.buscar('Luis') == '222' and a.total() == 1, '222, total=1', f"{a.buscar('Luis')}, total={a.total()}")

def t3():
    a = AgendaContactos()
    a.agregar('Eva', '999')
    r1 = a.eliminar('Eva')
    r2 = a.eliminar('Eva')
    return (r1 is True and r2 is False and a.buscar('Eva') is None, 'True, False, None', f"{r1}, {r2}, {a.buscar('Eva')}")

def t4():
    a = AgendaContactos()
    return (a.buscar('Nadie') is None and a.total() == 0, 'None, 0', f"{a.buscar('Nadie')}, {a.total()}")

_check('t1', 'Agregar y buscar con strip', False, t1)
_check('t2', 'Actualizar contacto existente', False, t2)
_check('t3', 'Eliminar existente e inexistente', False, t3)
_check('t4', 'Agenda vacía', True, t4)
`,
      optimality: {
        targetTimeComplexity: 'O(1)',
        targetSpaceComplexity: 'O(n)',
        disallowLoop: true,
        customChecks: ['require_dict_storage'],
        criteriaSummary: 'Almacenamiento interno en dict para operaciones O(1) promedio.',
      },
      hintApproach: 'Inicializa `self._contactos = {}` en `__init__`.',
      hintOptimization: 'En `eliminar`, usa `self._contactos.pop(nombre.strip(), None) is not None` para borrar en un solo lookup hash O(1).',
      optimalSolution: `class AgendaContactos:
    def __init__(self):
        self._contactos = {}

    def agregar(self, nombre, telefono):
        self._contactos[nombre.strip()] = telefono

    def buscar(self, nombre):
        return self._contactos.get(nombre.strip())

    def eliminar(self, nombre):
        return self._contactos.pop(nombre.strip(), None) is not None

    def total(self):
        return len(self._contactos)
`,
      optimalExplanation:
        'Un diccionario interno garantiza inserción, actualización, búsqueda, eliminación y conteo (`len`) en tiempo promedio O(1).',
    },
  ],
};
