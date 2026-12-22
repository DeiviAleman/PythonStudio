/* Pythonstudio — Web Worker with Pyodide CPython Engine, Spanish Syntax Diagnostics, AST & Big-O Analyzer */

const PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';

let pyodide = null;
let initPromise = null;

const PYTHON_ANALYZER_CODE = `
import ast
import copy
import io
import json
import math
import sys
import traceback
import contextlib

class _StepLimitExceeded(Exception):
    pass

_BUILTIN_NAMES = {
    'list', 'dict', 'set', 'tuple', 'str', 'int', 'float', 'bool',
    'sum', 'min', 'max', 'len', 'range', 'map', 'filter', 'type', 'id', 'input', 'print'
}

def _translate_syntax_error(err, code):
    msg = getattr(err, 'msg', str(err)) or str(err)
    lower = msg.lower()
    line = getattr(err, 'lineno', None) or 1
    col = getattr(err, 'offset', None) or 1
    end_line = getattr(err, 'end_lineno', None) or line
    end_col = getattr(err, 'end_offset', None) or (col + 1)

    lines = code.splitlines()
    src_line = lines[line - 1] if 1 <= line <= len(lines) else ''

    explanation = f"Error de sintaxis en la línea {line}: {msg}"
    suggestion = "Revisa paréntesis, comillas, dos puntos (:) y la indentación alrededor de esa línea."

    if isinstance(err, IndentationError) or 'indent' in lower:
        if 'expected an indented block' in lower:
            explanation = f"Se esperaba un bloque indentado debajo de la línea anterior (línea {line})."
            suggestion = "Usa 4 espacios después de def, if, elif, else, for, while, class, try o except."
        elif 'unexpected indent' in lower:
            explanation = f"Hay sangría (espacios) inesperada al inicio de la línea {line}."
            suggestion = "Alinea esta línea con el bloque al que pertenece (múltiplos de 4 espacios)."
        elif 'unindent does not match' in lower:
            explanation = f"La sangría de la línea {line} no coincide con ningún nivel de indentación previo."
            suggestion = "Verifica no mezclar 2, 3 o 4 espacios ni tabulaciones con espacios."
        else:
            explanation = f"Error de indentación en la línea {line}."
            suggestion = "Asegúrate de usar siempre 4 espacios por cada nivel de bloque."
    elif "expected ':'" in lower:
        explanation = f"Faltan los dos puntos ':' al final de la cabecera en la línea {line}."
        suggestion = "Toda declaración def, class, if, elif, else, for, while, try, except o with debe terminar con ':'."
    elif 'unterminated string literal' in lower or 'eol while scanning string' in lower:
        explanation = f"Hay una cadena de texto sin cerrar en la línea {line}."
        suggestion = "Asegúrate de cerrar las comillas simples (') o dobles (\\") en la misma línea, o usa triples comillas."
    elif 'was never closed' in lower:
        explanation = f"Un paréntesis, corchete o llave abierto en la línea {line} nunca se cerró."
        suggestion = "Cuenta cada (, [, { y comprueba que tenga su correspondiente ), ], }."
    elif 'unmatched' in lower:
        explanation = f"Hay un símbolo de cierre extra (como ')', ']' o '}}') en la línea {line}."
        suggestion = "Elimina el cierre sobrante o agrega el símbolo de apertura que falta."
    elif 'cannot assign to' in lower:
        explanation = f"Estás intentando asignar un valor a una expresión que no es una variable válida en la línea {line}."
        suggestion = "En condiciones usa '==' para comparar; '=' solo sirve para asignar a un nombre de variable."
    elif 'invalid syntax' in lower:
        stripped = src_line.strip()
        if any(stripped.startswith(k) for k in ('if ', 'elif ', 'while ')) and ' = ' in stripped and ' == ' not in stripped and ' := ' not in stripped:
            explanation = f"Parece que usaste '=' (asignación) en lugar de '==' (comparación) en la línea {line}."
            suggestion = "Cambia '=' por '==' dentro de la condición."
        elif any(stripped.startswith(k) for k in ('if ', 'elif ', 'else', 'for ', 'while ', 'def ', 'class ')) and not stripped.endswith(':'):
            explanation = f"Faltan los dos puntos ':' al final de la línea {line}."
            suggestion = "Agrega ':' al final de la sentencia."
        else:
            explanation = f"La estructura de Python en la línea {line} no es válida ({msg})."
            suggestion = "Comprueba palabras clave, comas entre argumentos, operadores y dos puntos ':'."
    elif 'return' in lower and 'outside function' in lower:
        explanation = f"'return' está fuera de una función en la línea {line}."
        suggestion = "Indenta el 'return' dentro de un bloque 'def ...:'."
    elif 'leading zeros' in lower:
        explanation = f"Los números decimales en Python no pueden empezar con cero (línea {line})."
        suggestion = "Elimina el cero a la izquierda (por ejemplo, escribe 7 en lugar de 07)."

    return {
        'line': line,
        'column': max(1, col),
        'endLine': max(line, end_line),
        'endColumn': max(col + 1, end_col),
        'severity': 'error',
        'code': type(err).__name__,
        'message': msg,
        'explanationEs': explanation,
        'suggestionEs': suggestion,
    }


def _translate_runtime_error(exc, code):
    etype = type(exc).__name__
    msg = str(exc)
    line = None
    tb = traceback.extract_tb(sys.exc_info()[2])
    for frame in reversed(tb):
        if frame.filename == '<student>':
            line = frame.lineno
            break

    explanation = f"Ocurrió un error {etype}: {msg}"
    if etype == 'NameError':
        explanation = f"Estás usando un nombre o variable que no existe ({msg}). Revisa mayúsculas/minúsculas o si olvidaste definirlo."
    elif etype == 'TypeError':
        explanation = f"Operación entre tipos incompatibles ({msg}). Verifica si estás mezclando str con int, o pasando una cantidad incorrecta de argumentos."
    elif etype == 'IndexError':
        explanation = "Intentaste acceder a una posición que está fuera del rango de la lista o cadena. Recuerda que los índices van de 0 a len(x) - 1."
    elif etype == 'KeyError':
        explanation = f"La clave {msg} no existe en el diccionario. Puedes comprobar con 'in' o usar dict.get(clave, defecto)."
    elif etype == 'ZeroDivisionError':
        explanation = "Intentaste dividir entre cero. Agrega una validación antes de dividir."
    elif etype == 'RecursionError':
        explanation = "Se superó el límite máximo de recursión. Revisa tu caso base o considera una solución iterativa / con memoización."
    elif etype == 'ValueError':
        explanation = f"Un valor no tiene el formato o rango esperado ({msg})."
    elif etype == 'AttributeError':
        explanation = f"El objeto no tiene ese método o atributo ({msg}). Revisa el tipo del dato."
    elif etype == '_StepLimitExceeded':
        explanation = "Tu código ejecutó demasiados pasos (posible bucle infinito o crecimiento exponencial excesivo)."

    return {
        'type': etype,
        'message': msg,
        'line': line,
        'explanationEs': explanation,
    }


def _collect_ast_warnings(tree):
    warnings = []
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            for default in list(node.args.defaults) + [d for d in node.args.kw_defaults if d is not None]:
                if isinstance(default, (ast.List, ast.Dict, ast.Set)):
                    warnings.append({
                        'line': node.lineno,
                        'column': node.col_offset + 1,
                        'endLine': node.lineno,
                        'endColumn': node.col_offset + len(node.name) + 5,
                        'severity': 'warning',
                        'code': 'MutableDefault',
                        'message': f"Argumento mutable por defecto en '{node.name}'",
                        'explanationEs': f"La función '{node.name}' usa una lista, diccionario o set como valor por defecto. Python crea ese objeto una sola vez y lo comparte entre llamadas.",
                        'suggestionEs': "Usa None como valor por defecto y crea la colección dentro de la función: if x is None: x = [].",
                    })
            # Check unreachable statements right after return/raise
            body = node.body
            for idx in range(len(body) - 1):
                if isinstance(body[idx], (ast.Return, ast.Raise)):
                    nxt = body[idx + 1]
                    warnings.append({
                        'line': nxt.lineno,
                        'column': nxt.col_offset + 1,
                        'endLine': nxt.lineno,
                        'endColumn': nxt.col_offset + 10,
                        'severity': 'warning',
                        'code': 'UnreachableCode',
                        'message': 'Código inalcanzable después de return/raise',
                        'explanationEs': f"La línea {nxt.lineno} nunca se ejecutará porque está después de un return o raise en el mismo bloque.",
                        'suggestionEs': "Elimina esa línea o muévela antes del return.",
                    })
                    break
        elif isinstance(node, ast.ExceptHandler):
            if node.type is None:
                warnings.append({
                    'line': node.lineno,
                    'column': node.col_offset + 1,
                    'endLine': node.lineno,
                    'endColumn': node.col_offset + 8,
                    'severity': 'warning',
                    'code': 'BareExcept',
                    'message': "Bloque 'except:' demasiado amplio",
                    'explanationEs': "Capturar todas las excepciones sin especificar tipo oculta errores reales de programación.",
                    'suggestionEs': "Especifica el tipo de error esperado, por ejemplo: except ValueError:.",
                })
        elif isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id in _BUILTIN_NAMES:
                    warnings.append({
                        'line': node.lineno,
                        'column': target.col_offset + 1,
                        'endLine': node.lineno,
                        'endColumn': target.col_offset + len(target.id) + 1,
                        'severity': 'warning',
                        'code': 'ShadowBuiltin',
                        'message': f"La variable '{target.id}' sobrescribe una función integrada",
                        'explanationEs': f"Usar '{target.id}' como nombre de variable oculta la función o tipo integrado de Python en este alcance.",
                        'suggestionEs': f"Elige un nombre más descriptivo (por ejemplo, 'total', 'items', 'resultado').",
                    })
    return warnings


def check_syntax(code):
    try:
        tree = ast.parse(code)
    except (SyntaxError, IndentationError, TabError) as err:
        return {'syntaxOk': False, 'diagnostics': [_translate_syntax_error(err, code)]}
    return {'syntaxOk': True, 'diagnostics': _collect_ast_warnings(tree)}


def _is_hash_expr(node):
    if isinstance(node, (ast.Dict, ast.Set, ast.DictComp, ast.SetComp)):
        return True
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
        return node.func.id in ('set', 'dict', 'frozenset', 'Counter', 'defaultdict')
    return False


def analyze_ast(code):
    metrics = {
        'maxLoopDepth': 0,
        'loopCount': 0,
        'hasRecursion': False,
        'hasMemoization': False,
        'usesSorting': False,
        'usesHashStructure': False,
        'linearMembershipInLoop': False,
        'stringConcatInLoop': False,
        'hasBinarySearch': False,
        'usesMinMaxInLoop': False,
        'cyclomaticComplexity': 1,
        'functionCount': 0,
        'classCount': 0,
        'loc': len([l for l in code.splitlines() if l.strip() and not l.strip().startswith('#')]),
    }
    findings = []

    try:
        tree = ast.parse(code)
    except SyntaxError:
        return {'metrics': metrics, 'findings': findings}

    # Track variable names known to be hash structures (dict/set) or strings
    hash_vars = set()
    str_vars = set()
    memo_decorators = False

    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom):
            if any(a.name in ('lru_cache', 'cache') for a in node.names):
                memo_decorators = True
        if isinstance(node, (ast.Dict, ast.Set, ast.DictComp, ast.SetComp)):
            metrics['usesHashStructure'] = True
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name):
                if node.func.id in ('set', 'dict', 'frozenset', 'Counter', 'defaultdict'):
                    metrics['usesHashStructure'] = True
                if node.func.id == 'sorted':
                    metrics['usesSorting'] = True
            elif isinstance(node.func, ast.Attribute):
                if node.func.attr == 'sort':
                    metrics['usesSorting'] = True
        if isinstance(node, ast.Assign):
            if _is_hash_expr(node.value):
                for t in node.targets:
                    if isinstance(t, ast.Name):
                        hash_vars.add(t.id)
            if isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):
                for t in node.targets:
                    if isinstance(t, ast.Name):
                        str_vars.add(t.id)
        if isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
            if node.value and _is_hash_expr(node.value):
                hash_vars.add(node.target.id)
            if node.value and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):
                str_vars.add(node.target.id)
        if isinstance(node, (ast.If, ast.While, ast.For, ast.AsyncFor, ast.IfExp, ast.ExceptHandler, ast.With)):
            metrics['cyclomaticComplexity'] += 1
        elif isinstance(node, ast.BoolOp):
            metrics['cyclomaticComplexity'] += max(1, len(node.values) - 1)
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            metrics['functionCount'] += 1
            for dec in node.decorator_list:
                dec_name = ''
                if isinstance(dec, ast.Name):
                    dec_name = dec.id
                elif isinstance(dec, ast.Call) and isinstance(dec.func, ast.Name):
                    dec_name = dec.func.id
                elif isinstance(dec, ast.Attribute):
                    dec_name = dec.attr
                if dec_name in ('lru_cache', 'cache') or memo_decorators and dec_name in ('lru_cache', 'cache'):
                    metrics['hasMemoization'] = True
            # Check recursion
            for inner in ast.walk(node):
                if isinstance(inner, ast.Call) and isinstance(inner.func, ast.Name) and inner.func.id == node.name:
                    metrics['hasRecursion'] = True
            # Heuristic memoization dict inside recursive function
            if metrics['hasRecursion'] and not metrics['hasMemoization']:
                for arg in node.args.args:
                    if arg.arg in ('memo', 'cache', 'dp'):
                        metrics['hasMemoization'] = True
                for inner in ast.walk(node):
                    if isinstance(inner, ast.Assign):
                        for t in inner.targets:
                            if isinstance(t, ast.Subscript) and isinstance(t.value, ast.Name) and t.value.id in hash_vars:
                                metrics['hasMemoization'] = True
        if isinstance(node, ast.ClassDef):
            metrics['classCount'] += 1

    # Walk loops tracking nesting depth
    loop_findings_seen = set()

    def walk_loops(node, depth):
        is_loop = isinstance(node, (ast.For, ast.AsyncFor, ast.While))
        is_comp = isinstance(node, (ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp))
        next_depth = depth
        if is_loop:
            metrics['loopCount'] += 1
            next_depth = depth + 1
            if next_depth > metrics['maxLoopDepth']:
                metrics['maxLoopDepth'] = next_depth
            if isinstance(node, ast.While):
                has_mid = False
                for sub in ast.walk(node):
                    if isinstance(sub, ast.BinOp) and isinstance(sub.op, ast.FloorDiv):
                        if isinstance(sub.right, ast.Constant) and sub.right.value == 2:
                            has_mid = True
                if has_mid:
                    metrics['hasBinarySearch'] = True
        elif is_comp:
            next_depth = depth + len(node.generators)
            if next_depth > metrics['maxLoopDepth']:
                metrics['maxLoopDepth'] = next_depth

        if depth >= 1 or is_loop:
            active = depth >= 1
            if active:
                if isinstance(node, ast.Compare):
                    for op, comp in zip(node.ops, node.comparators):
                        if isinstance(op, (ast.In, ast.NotIn)):
                            if isinstance(comp, ast.Name) and comp.id not in hash_vars and comp.id not in str_vars:
                                # Only flag if comp is not clearly a small literal or dict/set
                                key = ('in', getattr(node, 'lineno', 0), comp.id)
                                if key not in loop_findings_seen:
                                    loop_findings_seen.add(key)
                                    metrics['linearMembershipInLoop'] = True
                                    findings.append({
                                        'line': getattr(node, 'lineno', None),
                                        'severity': 'warning',
                                        'title': f"Posible búsqueda lineal 'in {comp.id}' dentro de bucle",
                                        'message': f"Comprobar pertenencia sobre '{comp.id}' si es una lista cuesta O(n) por cada iteración (total O(n²)). Considera convertirla a set o dict para búsquedas O(1).",
                                    })
                            elif isinstance(comp, ast.Slice):
                                metrics['linearMembershipInLoop'] = True
                if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
                    if node.func.attr in ('count', 'index', 'remove'):
                        key = ('attr', getattr(node, 'lineno', 0), node.func.attr)
                        if key not in loop_findings_seen:
                            loop_findings_seen.add(key)
                            metrics['linearMembershipInLoop'] = True
                            findings.append({
                                'line': getattr(node, 'lineno', None),
                                'severity': 'warning',
                                'title': f"Método '.{node.func.attr}()' dentro de un bucle",
                                'message': f"'.{node.func.attr}()' recorre la colección en O(n). Usarlo dentro de un bucle puede elevar el costo a O(n²).",
                            })
                if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
                    if node.func.id in ('min', 'max') and len(node.args) == 1:
                        metrics['usesMinMaxInLoop'] = True
                if isinstance(node, ast.AugAssign) and isinstance(node.op, ast.Add) and isinstance(node.target, ast.Name):
                    if node.target.id in str_vars or isinstance(node.value, (ast.Constant, ast.JoinedStr)) and (isinstance(node.value, ast.JoinedStr) or isinstance(node.value.value, str)):
                        key = ('strcat', getattr(node, 'lineno', 0), node.target.id)
                        if key not in loop_findings_seen:
                            loop_findings_seen.add(key)
                            metrics['stringConcatInLoop'] = True
                            findings.append({
                                'line': getattr(node, 'lineno', None),
                                'severity': 'warning',
                                'title': f"Concatenación de texto '+=' en bucle ('{node.target.id}')",
                                'message': "En Python las cadenas son inmutables: concatenarlas repetidamente con '+=' en un bucle copia todo el texto cada vez (O(n²)). Acumula en una lista y usa ''.join(partes).",
                            })

        for child in ast.iter_child_nodes(node):
            walk_loops(child, next_depth)

    walk_loops(tree, 0)

    if metrics['maxLoopDepth'] >= 2:
        findings.append({
            'severity': 'warning',
            'title': f"Bucles anidados (profundidad {metrics['maxLoopDepth']})",
            'message': "Tener bucles anidados suele indicar complejidad polinomial (O(n²) o mayor). Revisa si puedes evitar el bucle interno con un dict/set, dos punteros o una fórmula directa.",
        })

    if metrics['hasRecursion'] and not metrics['hasMemoization']:
        findings.append({
            'severity': 'info',
            'title': 'Recursión sin memoización detectada',
            'message': "Si la recursión resuelve subproblemas repetidos (como Fibonacci), sin memoización o enfoque iterativo puede crecer de forma exponencial O(2ⁿ).",
        })

    return {'metrics': metrics, 'findings': findings}


def _profile_complexity(entry_obj, benchmark_code, sizes):
    if not benchmark_code or not sizes:
        return None, []
    bench_ns = {}
    try:
        exec(compile(benchmark_code, '<benchmark>', 'exec'), bench_ns)
    except Exception:
        return None, []

    make_input = bench_ns.get('make_input')
    if not callable(make_input):
        return None, []

    samples = []
    max_steps = 200000

    for n in sizes:
        try:
            args = make_input(n)
            if not isinstance(args, tuple):
                args = (args,)
        except Exception:
            break

        steps = 0
        def tracer(frame, event, arg):
            nonlocal steps
            if event == 'line' or event == 'call':
                steps += 1
                if steps > max_steps:
                    raise _StepLimitExceeded(f"Más de {max_steps} pasos para n={n}")
            return tracer

        try:
            sys.settrace(tracer)
            entry_obj(*args)
        except _StepLimitExceeded:
            samples.append({'n': n, 'steps': max_steps})
            break
        except Exception:
            break
        finally:
            sys.settrace(None)

        samples.append({'n': int(n), 'steps': int(steps)})

    if len(samples) < 2:
        return None, samples

    # Compare growth ratio from first to last valid sample
    s0 = samples[0]
    s_last = samples[-1]
    if s0['n'] <= 1 or s_last['n'] <= s0['n']:
        return None, samples

    n_ratio = s_last['n'] / s0['n']
    step_ratio = max(1, s_last['steps']) / max(1, s0['steps'])
    step_diff = s_last['steps'] - s0['steps']

    if s_last['steps'] >= max_steps and step_ratio > n_ratio * 2.5:
        return 'O(n²)', samples

    if step_diff <= 2 or step_ratio <= 1.2:
        return 'O(1)', samples

    # Log ratio check
    log_ratio = math.log2(max(2, s_last['n'])) / math.log2(max(2, s0['n']))
    if step_ratio <= max(log_ratio * 1.45, 2.2) and step_ratio < n_ratio * 0.55:
        return 'O(log n)', samples

    exponent = math.log(max(1.01, step_ratio)) / math.log(max(1.01, n_ratio))
    if exponent >= 2.8:
        return 'O(2ⁿ)', samples
    if exponent >= 1.55:
        return 'O(n²)', samples
    if exponent >= 1.2:
        # Check n log n vs n
        nlogn_ratio = (s_last['n'] * math.log2(max(2, s_last['n']))) / (s0['n'] * math.log2(max(2, s0['n'])))
        if abs(step_ratio - nlogn_ratio) < abs(step_ratio - n_ratio):
            return 'O(n log n)', samples
    return 'O(n)', samples


_COMPLEXITY_RANK = {
    'O(1)': 0,
    'O(log n)': 1,
    'O(n)': 2,
    'O(n log n)': 3,
    'O(n²)': 4,
    'O(2ⁿ)': 5,
}


def _values_equal(actual, expected, case):
    tol = case.get('floatTolerance')
    if tol is not None:
        if isinstance(actual, (int, float)) and isinstance(expected, (int, float)):
            return abs(actual - expected) <= tol
        return False
    if case.get('unorderedGroups'):
        if not isinstance(actual, list) or not isinstance(expected, list):
            return False
        norm_a = sorted([sorted(g) for g in actual])
        norm_e = sorted([sorted(g) for g in expected])
        return norm_a == norm_e
    if case.get('unordered'):
        if not isinstance(actual, list) or not isinstance(expected, list):
            return False
        try:
            return sorted(actual) == sorted(expected)
        except Exception:
            return actual == expected
    return actual == expected


def evaluate_exercise(code, spec_json):
    spec = json.loads(spec_json)
    syntax_res = check_syntax(code)
    if not syntax_res['syntaxOk']:
        return {
            'syntaxOk': False,
            'diagnostics': syntax_res['diagnostics'],
            'stdout': '',
            'allTestsPassed': False,
            'visibleTests': [],
            'hiddenSummary': {'total': 0, 'passed': 0, 'failedItems': []},
            'durationMs': 0,
        }

    stdout_buf = io.StringIO()
    ns = {'__name__': '__student__'}
    runtime_error = None
    try:
        compiled = compile(code, '<student>', 'exec')
        with contextlib.redirect_stdout(stdout_buf):
            exec(compiled, ns)
    except Exception as exc:
        runtime_error = _translate_runtime_error(exc, code)

    if runtime_error is not None:
        return {
            'syntaxOk': True,
            'diagnostics': syntax_res['diagnostics'],
            'runtimeError': runtime_error,
            'stdout': stdout_buf.getvalue(),
            'allTestsPassed': False,
            'visibleTests': [],
            'hiddenSummary': {'total': 0, 'passed': 0, 'failedItems': []},
            'durationMs': 0,
        }

    entry_name = spec['entryPoint']
    entry_obj = ns.get(entry_name)
    if entry_obj is None:
        return {
            'syntaxOk': True,
            'diagnostics': syntax_res['diagnostics'],
            'runtimeError': {
                'type': 'NameError',
                'message': f"No se encontró '{entry_name}'",
                'explanationEs': f"Tu código debe definir la {'clase' if spec.get('kind') == 'class' else 'función'} llamada exactamente '{entry_name}'.",
            },
            'stdout': stdout_buf.getvalue(),
            'allTestsPassed': False,
            'visibleTests': [],
            'hiddenSummary': {'total': 0, 'passed': 0, 'failedItems': []},
            'durationMs': 0,
        }

    visible_tests = []
    hidden_failed = []
    hidden_total = 0
    hidden_passed = 0
    all_passed = True

    if spec.get('testScript'):
        test_ns = dict(ns)
        try:
            with contextlib.redirect_stdout(stdout_buf):
                exec(compile(spec['testScript'], '<tests>', 'exec'), test_ns)
            raw_results = test_ns.get('results', [])
            for r in raw_results:
                item = {
                    'id': str(r.get('id', '')),
                    'label': str(r.get('label', 'Test')),
                    'hidden': bool(r.get('hidden', False)),
                    'passed': bool(r.get('passed', False)),
                    'argsDisplay': str(r.get('argsDisplay', '')),
                    'expectedDisplay': str(r.get('expectedDisplay', '')),
                    'actualDisplay': str(r.get('actualDisplay', '')),
                }
                if r.get('errorMessage'):
                    item['errorMessage'] = str(r['errorMessage'])
                if r.get('errorExplanationEs'):
                    item['errorExplanationEs'] = str(r['errorExplanationEs'])
                if not item['passed']:
                    all_passed = False
                if item['hidden']:
                    hidden_total += 1
                    if item['passed']:
                        hidden_passed += 1
                    else:
                        hidden_failed.append(item)
                else:
                    visible_tests.append(item)
        except Exception as exc:
            runtime_error = _translate_runtime_error(exc, code)
            all_passed = False
    else:
        for case in spec.get('tests', []):
            is_hidden = bool(case.get('hidden', False))
            args_copy = copy.deepcopy(case.get('args', []))
            expected = case.get('expected')
            item = {
                'id': case['id'],
                'label': case['label'],
                'hidden': is_hidden,
                'passed': False,
                'argsDisplay': ', '.join(repr(a) for a in case.get('args', [])),
                'expectedDisplay': repr(expected),
                'actualDisplay': '',
            }
            try:
                with contextlib.redirect_stdout(stdout_buf):
                    actual = entry_obj(*args_copy)
                item['actualDisplay'] = repr(actual)
                item['passed'] = _values_equal(actual, expected, case)
            except Exception as exc:
                err_info = _translate_runtime_error(exc, code)
                item['passed'] = False
                item['actualDisplay'] = f"{err_info['type']}: {err_info['message']}"
                item['errorMessage'] = err_info['message']
                item['errorExplanationEs'] = err_info['explanationEs']
            if not item['passed']:
                all_passed = False
            if is_hidden:
                hidden_total += 1
                if item['passed']:
                    hidden_passed += 1
                else:
                    hidden_failed.append(item)
            else:
                visible_tests.append(item)

    optimality = None
    if all_passed:
        opt_cfg = spec.get('optimality', {})
        ast_data = analyze_ast(code)
        m = ast_data['metrics']
        findings = list(ast_data['findings'])
        score = 100

        target_c = opt_cfg.get('targetTimeComplexity', 'O(n)')
        target_space = opt_cfg.get('targetSpaceComplexity', 'O(1)')

        est_c = None
        samples = []
        if opt_cfg.get('benchmarkCode'):
            est_c, samples = _profile_complexity(
                entry_obj,
                opt_cfg.get('benchmarkCode'),
                opt_cfg.get('benchmarkSizes', [20, 80, 320]),
            )

        # Heuristic fallback complexity if benchmark wasn't defined or inconclusive
        if est_c is None:
            if m['hasRecursion'] and not m['hasMemoization'] and target_c in ('O(n)', 'O(log n)', 'O(1)'):
                est_c = 'O(2ⁿ)'
            elif m['maxLoopDepth'] >= 2 or m['linearMembershipInLoop'] or m['stringConcatInLoop']:
                est_c = 'O(n²)'
            elif m['usesSorting']:
                est_c = 'O(n log n)'
            elif m['hasBinarySearch']:
                est_c = 'O(log n)'
            elif m['loopCount'] >= 1 or m['hasRecursion']:
                est_c = 'O(n)'
            else:
                est_c = 'O(1)'

        target_rank = _COMPLEXITY_RANK.get(target_c, 2)
        est_rank = _COMPLEXITY_RANK.get(est_c, 2)

        if est_rank > target_rank:
            diff = est_rank - target_rank
            penalty = 35 if (opt_cfg.get('strictComplexity') or diff >= 2) else 25
            score -= penalty
            findings.append({
                'severity': 'error',
                'title': f"Complejidad estimada {est_c} mayor al objetivo {target_c}",
                'message': f"El perfilado determinista sugiere que tu solución escala como {est_c}, mientras que este problema puede resolverse en {target_c}.",
                'penalty': penalty,
            })

        if opt_cfg.get('maxLoopDepth') is not None and m['maxLoopDepth'] > opt_cfg['maxLoopDepth']:
            score -= 25
            findings.append({
                'severity': 'error',
                'title': f"Anidación de bucles excesiva ({m['maxLoopDepth']})",
                'message': f"Se permite una profundidad máxima de {opt_cfg['maxLoopDepth']} para alcanzar la solución óptima.",
                'penalty': 25,
            })

        if opt_cfg.get('disallowLoop') and m['loopCount'] > 0:
            score -= 35
            findings.append({
                'severity': 'error',
                'title': 'Se usó un bucle donde existe fórmula directa O(1)',
                'message': 'Este ejercicio puede resolverse sin iterar usando aritmética directa en tiempo constante O(1).',
                'penalty': 35,
            })

        if opt_cfg.get('disallowSorting') and m['usesSorting']:
            score -= 25
            findings.append({
                'severity': 'error',
                'title': 'Ordenamiento innecesario (O(n log n))',
                'message': 'Ordenar la colección completa cuesta O(n log n). Puedes lograr O(n) en una sola pasada sin ordenar.',
                'penalty': 25,
            })

        if opt_cfg.get('disallowLinearMembershipInLoop') and m['linearMembershipInLoop']:
            score -= 30
            findings.append({
                'severity': 'error',
                'title': 'Búsqueda lineal repetida dentro de un bucle',
                'message': 'Usa un set o dict para consultas de pertenencia O(1) en lugar de recorrer listas en cada iteración.',
                'penalty': 30,
            })

        if opt_cfg.get('disallowStringConcatInLoop') and m['stringConcatInLoop']:
            score -= 25
            findings.append({
                'severity': 'error',
                'title': 'Concatenación ineficiente de cadenas en bucle',
                'message': "Acumula los fragmentos en una lista y únelos al final con ''.join(partes) o ', '.join(partes).",
                'penalty': 25,
            })

        if opt_cfg.get('requireMemoizationIfRecursive') and m['hasRecursion'] and not m['hasMemoization']:
            score -= 35
            findings.append({
                'severity': 'error',
                'title': 'Recursión sin memoización',
                'message': 'Tu función recursiva repite cálculos. Agrega un diccionario memo, @lru_cache o usa un bucle iterativo.',
                'penalty': 35,
            })

        if opt_cfg.get('disallowRecursion') and m['hasRecursion']:
            score -= 20
            findings.append({
                'severity': 'warning',
                'title': 'Se recomienda versión iterativa',
                'message': 'Evita el costo extra de pila de llamadas usando un enfoque iterativo O(1) de espacio.',
                'penalty': 20,
            })

        # Custom checks
        lower_code = code.lower()
        for chk in opt_cfg.get('customChecks', []):
            if chk == 'require_hash_structure' and not m['usesHashStructure']:
                score -= 25
                findings.append({
                    'severity': 'error',
                    'title': 'No se detectó estructura hash (dict / set)',
                    'message': 'Para lograr O(n) real aquí conviene usar un diccionario o conjunto para lookups en tiempo constante O(1).',
                    'penalty': 25,
                })
            elif chk == 'require_binary_search' and not m['hasBinarySearch']:
                score -= 35
                findings.append({
                    'severity': 'error',
                    'title': 'No se detectó división binaria (// 2)',
                    'message': 'La búsqueda binaria reduce el intervalo a la mitad en cada iteración usando el índice medio (izq + der) // 2.',
                    'penalty': 35,
                })
            elif chk == 'no_builtin_pow_starstar':
                if '**' in code or 'pow(' in code:
                    score -= 30
                    findings.append({
                        'severity': 'warning',
                        'title': 'Usaste el operador integrado en lugar de implementar exponenciación rápida',
                        'message': 'El objetivo de este reto es practicar la lógica divide y vencerás en O(log n) dividiendo el exponente a la mitad.',
                        'penalty': 30,
                    })
            elif chk == 'require_value_error_guard':
                if 'valueerror' not in lower_code or 'raise' not in lower_code:
                    score -= 20
                    findings.append({
                        'severity': 'warning',
                        'title': 'Falta validación explícita con raise ValueError',
                        'message': 'Protege los invariantes de tu clase lanzando ValueError ante entradas inválidas.',
                        'penalty': 20,
                    })
            elif chk == 'no_min_builtin_in_class':
                tree_tmp = ast.parse(code)
                for n_tmp in ast.walk(tree_tmp):
                    if isinstance(n_tmp, ast.FunctionDef) and n_tmp.name == 'get_min':
                        for sub in ast.walk(n_tmp):
                            if isinstance(sub, ast.Call) and isinstance(sub.func, ast.Name) and sub.func.id == 'min':
                                score -= 35
                                findings.append({
                                    'severity': 'error',
                                    'title': 'get_min() llama a min(), que cuesta O(n)',
                                    'message': 'Mantén una pila auxiliar de mínimos sincronizada para responder get_min() en O(1).',
                                    'penalty': 35,
                                })
                                break
            elif chk == 'no_sorted_or_sort' and m['usesSorting']:
                score -= 25
                findings.append({
                    'severity': 'error',
                    'title': 'Se utilizó sort/sorted innecesariamente',
                    'message': 'Puedes resolver este ejercicio sin ordenar toda la lista.',
                    'penalty': 25,
                })
            elif chk == 'require_dict_storage' and not m['usesHashStructure']:
                score -= 25
                findings.append({
                    'severity': 'error',
                    'title': 'Usa un diccionario (dict) como almacenamiento interno',
                    'message': 'Un dict te da inserción, búsqueda y borrado en tiempo promedio O(1).',
                    'penalty': 25,
                })
            elif chk == 'no_division_operator':
                tree_tmp = ast.parse(code)
                has_div = any(isinstance(n_tmp, (ast.Div, ast.FloorDiv)) for n_tmp in ast.walk(tree_tmp))
                if has_div:
                    score -= 30
                    findings.append({
                        'severity': 'error',
                        'title': 'Se usó división (/ o //) en un problema que la prohíbe',
                        'message': 'En esta pregunta de entrevista no puedes dividir (además falla con ceros). Resuélvelo con productos prefijo de izquierda a derecha y sufijo de derecha a izquierda en O(n).',
                        'penalty': 30,
                    })

        # Add warning penalty for syntax-level warnings
        if len(syntax_res['diagnostics']) > 0:
            score -= 5 * min(2, len(syntax_res['diagnostics']))

        score = max(0, min(100, score))
        if score >= 85 and est_rank <= target_rank:
            verdict = 'optimal'
            summary = f"¡Excelente! Tu solución pasa todas las pruebas y alcanza el objetivo {target_c}."
        elif score >= 60:
            verdict = 'acceptable'
            summary = f"Funciona correctamente, aunque todavía hay margen para pulir hacia {target_c} o mejorar buenas prácticas."
        else:
            verdict = 'suboptimal'
            summary = f"Tu solución es correcta funcionalmente, pero no es óptima para entradas grandes. Objetivo: {target_c}."

        if verdict == 'optimal' and not any(f['severity'] == 'good' for f in findings):
            findings.insert(0, {
                'severity': 'good',
                'title': 'Cumple con los criterios de optimalidad',
                'message': opt_cfg.get('criteriaSummary', 'Complejidad y estructura adecuadas para el problema.'),
            })

        optimality = {
            'verdict': verdict,
            'score': score,
            'estimatedComplexity': est_c,
            'targetTimeComplexity': target_c,
            'targetSpaceComplexity': target_space,
            'metrics': m,
            'findings': findings,
            'scalingSamples': samples,
            'summary': summary,
        }

    return {
        'syntaxOk': True,
        'diagnostics': syntax_res['diagnostics'],
        'runtimeError': runtime_error,
        'stdout': stdout_buf.getvalue(),
        'allTestsPassed': all_passed,
        'visibleTests': visible_tests,
        'hiddenSummary': {
            'total': hidden_total,
            'passed': hidden_passed,
            'failedItems': hidden_failed,
        },
        'optimality': optimality,
        'durationMs': 0,
    }


def run_playground(code):
    syntax_res = check_syntax(code)
    ast_data = analyze_ast(code)
    if not syntax_res['syntaxOk']:
        return {
            'syntaxOk': False,
            'diagnostics': syntax_res['diagnostics'],
            'stdout': '',
            'metrics': ast_data['metrics'],
            'findings': ast_data['findings'],
            'durationMs': 0,
        }

    stdout_buf = io.StringIO()
    ns = {'__name__': '__main__'}
    runtime_error = None
    try:
        compiled = compile(code, '<student>', 'exec')
        with contextlib.redirect_stdout(stdout_buf):
            exec(compiled, ns)
    except Exception as exc:
        runtime_error = _translate_runtime_error(exc, code)

    findings = list(ast_data['findings'])
    if not findings and runtime_error is None:
        findings.append({
            'severity': 'good',
            'title': 'Código limpio y sin alertas estructurales',
            'message': 'No se detectaron bucles anidados innecesarios, concatenaciones ineficientes ni búsquedas lineales riesgosas.',
        })

    return {
        'syntaxOk': True,
        'diagnostics': syntax_res['diagnostics'],
        'stdout': stdout_buf.getvalue(),
        'runtimeError': runtime_error,
        'metrics': ast_data['metrics'],
        'findings': findings,
        'durationMs': 0,
    }
`;

async function ensurePyodide() {
  if (pyodide) return pyodide;
  if (!initPromise) {
    initPromise = (async () => {
      importScripts(PYODIDE_BASE + 'pyodide.js');
      const instance = await loadPyodide({ indexURL: PYODIDE_BASE });
      await instance.runPythonAsync(PYTHON_ANALYZER_CODE);
      pyodide = instance;
      self.postMessage({ type: 'ready' });
      return instance;
    })().catch((err) => {
      initPromise = null;
      self.postMessage({ type: 'init-error', error: String(err && err.message ? err.message : err) });
      throw err;
    });
  }
  return initPromise;
}

self.onmessage = async (event) => {
  const { id, action, code, spec } = event.data || {};
  if (action === 'init') {
    try {
      await ensurePyodide();
    } catch {
      // handled above
    }
    return;
  }

  const start = performance.now();
  try {
    const py = await ensurePyodide();
    let resultJson;
    if (action === 'checkSyntax') {
      py.globals.set('_ps_code', code || '');
      resultJson = py.runPython('json.dumps(check_syntax(_ps_code))');
    } else if (action === 'evaluate') {
      py.globals.set('_ps_code', code || '');
      py.globals.set('_ps_spec', JSON.stringify(spec || {}));
      resultJson = py.runPython('json.dumps(evaluate_exercise(_ps_code, _ps_spec))');
    } else if (action === 'playground') {
      py.globals.set('_ps_code', code || '');
      resultJson = py.runPython('json.dumps(run_playground(_ps_code))');
    } else {
      throw new Error('Acción desconocida: ' + action);
    }

    const parsed = JSON.parse(resultJson);
    parsed.durationMs = Math.max(1, Math.round(performance.now() - start));
    self.postMessage({ id, ok: true, result: parsed });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: String(err && err.message ? err.message : err),
    });
  }
};
