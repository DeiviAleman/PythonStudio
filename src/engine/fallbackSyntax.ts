import { SyntaxDiagnostic } from '../types/curriculum';

const HEADER_KEYWORDS = /^(if|elif|else|for|while|def|class|try|except|finally|with)\b/;

/**
 * Lightweight pre-validator executed in TypeScript while Pyodide is still loading.
 * Once Pyodide is ready, Python's real `ast.parse()` replaces this completely.
 */
export function quickCheckSyntax(code: string): SyntaxDiagnostic[] {
  const diagnostics: SyntaxDiagnostic[] = [];
  const lines = code.split(/\r?\n/);

  const stack: { ch: string; line: number; col: number }[] = [];
  const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
  const closing: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

  let inTriple: string | null = null;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const lineNo = i + 1;
    let inSingle = false;
    let inDouble = false;

    for (let j = 0; j < raw.length; j++) {
      const ch = raw[j];
      const next3 = raw.slice(j, j + 3);
      const prev = j > 0 ? raw[j - 1] : '';

      if (inTriple) {
        if (next3 === inTriple) {
          inTriple = null;
          j += 2;
        }
        continue;
      }

      if (!inSingle && !inDouble) {
        if (next3 === '"""' || next3 === "'''") {
          inTriple = next3;
          j += 2;
          continue;
        }
        if (ch === '#') break;
      }

      if (ch === "'" && !inDouble && prev !== '\\') {
        inSingle = !inSingle;
        continue;
      }
      if (ch === '"' && !inSingle && prev !== '\\') {
        inDouble = !inDouble;
        continue;
      }

      if (inSingle || inDouble) continue;

      if (pairs[ch]) {
        stack.push({ ch, line: lineNo, col: j + 1 });
      } else if (closing[ch]) {
        const last = stack[stack.length - 1];
        if (!last || last.ch !== closing[ch]) {
          diagnostics.push({
            line: lineNo,
            column: j + 1,
            endLine: lineNo,
            endColumn: j + 2,
            severity: 'error',
            code: 'SyntaxError',
            message: `Unmatched '${ch}'`,
            explanationEs: `Hay un símbolo de cierre '${ch}' sin pareja en la línea ${lineNo}.`,
            suggestionEs: 'Revisa los paréntesis, corchetes o llaves en esa línea.',
          });
          return diagnostics;
        }
        stack.pop();
      }
    }

    if (!inTriple && (inSingle || inDouble)) {
      diagnostics.push({
        line: lineNo,
        column: 1,
        endLine: lineNo,
        endColumn: raw.length + 1,
        severity: 'error',
        code: 'SyntaxError',
        message: 'Unterminated string literal',
        explanationEs: `Hay una cadena de texto sin cerrar en la línea ${lineNo}.`,
        suggestionEs: 'Cierra las comillas simples o dobles al final de la cadena.',
      });
      return diagnostics;
    }

    const trimmed = raw.replace(/#.*$/, '').trim();
    if (
      trimmed &&
      !inTriple &&
      stack.length === 0 &&
      HEADER_KEYWORDS.test(trimmed) &&
      !trimmed.endsWith(':') &&
      !trimmed.endsWith('\\')
    ) {
      diagnostics.push({
        line: lineNo,
        column: 1,
        endLine: lineNo,
        endColumn: raw.length + 1,
        severity: 'error',
        code: 'SyntaxError',
        message: "expected ':'",
        explanationEs: `Parece que faltan los dos puntos ':' al final de la línea ${lineNo}.`,
        suggestionEs: "Agrega ':' al final de la cabecera (def, if, elif, else, for, while, class).",
      });
    }
  }

  if (stack.length > 0) {
    const open = stack[stack.length - 1];
    diagnostics.push({
      line: open.line,
      column: open.col,
      endLine: open.line,
      endColumn: open.col + 1,
      severity: 'error',
      code: 'SyntaxError',
      message: `'${open.ch}' was never closed`,
      explanationEs: `El símbolo '${open.ch}' abierto en la línea ${open.line} no se ha cerrado.`,
      suggestionEs: `Agrega '${pairs[open.ch]}' para cerrarlo correctamente.`,
    });
  }

  return diagnostics;
}
