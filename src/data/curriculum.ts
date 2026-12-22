import { Exercise, ModuleData } from '../types/curriculum';
import { module1 } from './modules/module1';
import { module2 } from './modules/module2';
import { module3 } from './modules/module3';
import { module4 } from './modules/module4';
import { module5 } from './modules/module5';
import { module6 } from './modules/module6';
import { module7 } from './modules/module7';
import { module8 } from './modules/module8';
import { module9 } from './modules/module9';

export const MODULES: ModuleData[] = [
  module1,
  module2,
  module3,
  module4,
  module5,
  module6,
  module7,
  module8,
  module9,
];

export const ALL_EXERCISES: Exercise[] = MODULES.flatMap((m) => m.exercises);

export function getModuleById(id?: string): ModuleData | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getExerciseById(moduleId?: string, exerciseId?: string): Exercise | undefined {
  const mod = getModuleById(moduleId);
  if (!mod) return undefined;
  return mod.exercises.find((e) => e.id === exerciseId);
}

export function getAdjacentExercises(moduleId: string, exerciseId: string): {
  prev: { moduleId: string; exerciseId: string; title: string } | null;
  next: { moduleId: string; exerciseId: string; title: string } | null;
} {
  const idx = ALL_EXERCISES.findIndex((e) => e.moduleId === moduleId && e.id === exerciseId);
  if (idx === -1) return { prev: null, next: null };
  const prevEx = idx > 0 ? ALL_EXERCISES[idx - 1] : null;
  const nextEx = idx < ALL_EXERCISES.length - 1 ? ALL_EXERCISES[idx + 1] : null;
  return {
    prev: prevEx ? { moduleId: prevEx.moduleId, exerciseId: prevEx.id, title: prevEx.title } : null,
    next: nextEx ? { moduleId: nextEx.moduleId, exerciseId: nextEx.id, title: nextEx.title } : null,
  };
}

export const PLAYGROUND_TEMPLATES: { id: string; title: string; code: string }[] = [
  {
    id: 'hello',
    title: 'Hola Pythonstudio',
    code: `# Playground libre de Pythonstudio
# Experimenta con cualquier algoritmo, revisa sintaxis y métricas AST.

def saludo_optimizado(nombre):
    return f"¡Hola, {nombre.strip()}! Listo para dominar fundamentos."

print(saludo_optimizado("  Developer  "))

cuadrados = [x * x for x in range(1, 6)]
print("Cuadrados:", cuadrados)
`,
  },
  {
    id: 'compare-opt',
    title: 'Demo: Alerta AST (O(n²) vs O(n))',
    code: `# Pulsa "Ejecutar y Analizar" para ver las alertas AST de optimalidad.

def buscar_comunes_lento(a, b):
    salida = []
    for x in a:
        if x in b:  # O(n) dentro de un bucle -> alerta AST
            salida.append(x)
    return salida

def construir_texto_lento(items):
    texto = ""
    for item in items:
        texto += item + ","  # Concatenación '+=' en bucle -> alerta AST
    return texto

print(buscar_comunes_lento([1, 2, 3, 4], [2, 4, 6]))
print(construir_texto_lento(["a", "b", "c"]))
`,
  },
  {
    id: 'two-pointers',
    title: 'Patrón Dos Punteros',
    code: `def invertir_en_sitio(lista):
    izq, der = 0, len(lista) - 1
    while izq < der:
        lista[izq], lista[der] = lista[der], lista[izq]
        izq += 1
        der -= 1
    return lista

nums = [10, 20, 30, 40, 50]
print("Invertida O(n) tiempo / O(1) espacio:", invertir_en_sitio(nums))
`,
  },
];
