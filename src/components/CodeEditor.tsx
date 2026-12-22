import { useEffect, useRef } from 'react';
import { Compartment, EditorState } from '@codemirror/state';
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from '@codemirror/commands';
import {
  bracketMatching,
  HighlightStyle,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language';
import { autocompletion, closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { python } from '@codemirror/lang-python';
import { Diagnostic, setDiagnostics } from '@codemirror/lint';
import { tags as t } from '@lezer/highlight';
import { SyntaxDiagnostic } from '../types/curriculum';

const darkHighlight = HighlightStyle.define([
  { tag: t.keyword, color: '#c084fc', fontWeight: '600' },
  { tag: [t.name, t.deleted, t.character, t.macroName], color: '#e2e8f0' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#60a5fa' },
  { tag: [t.string, t.special(t.string)], color: '#34d399' },
  { tag: [t.number, t.bool, t.null], color: '#fbbf24' },
  { tag: [t.comment], color: '#64748b', fontStyle: 'italic' },
  { tag: [t.operator, t.punctuation], color: '#94a3b8' },
  { tag: [t.className, t.typeName], color: '#38bdf8', fontWeight: '600' },
  { tag: [t.self], color: '#f472b6' },
]);

const lightHighlight = HighlightStyle.define([
  { tag: t.keyword, color: '#7c3aed', fontWeight: '600' },
  { tag: [t.name, t.deleted, t.character, t.macroName], color: '#0f172a' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#2563eb' },
  { tag: [t.string, t.special(t.string)], color: '#059669' },
  { tag: [t.number, t.bool, t.null], color: '#b45309' },
  { tag: [t.comment], color: '#64748b', fontStyle: 'italic' },
  { tag: [t.operator, t.punctuation], color: '#475569' },
  { tag: [t.className, t.typeName], color: '#0284c7', fontWeight: '600' },
  { tag: [t.self], color: '#db2777' },
]);

function makeTheme(isDark: boolean) {
  return [
    EditorView.theme(
      {
        '&': {
          backgroundColor: isDark ? '#090d14' : '#ffffff',
          color: isDark ? '#e2e8f0' : '#0f172a',
          height: '100%',
        },
        '.cm-content': {
          caretColor: isDark ? '#818cf8' : '#4f46e5',
          padding: '12px 0',
        },
        '.cm-gutters': {
          backgroundColor: isDark ? '#0c111a' : '#f8fafc',
          color: isDark ? '#475569' : '#94a3b8',
          borderRight: `1px solid ${isDark ? '#1e293b' : '#e2e8f0'}`,
          paddingRight: '6px',
        },
        '.cm-activeLine': {
          backgroundColor: isDark ? 'rgba(99, 102, 241, 0.08)' : 'rgba(79, 70, 229, 0.05)',
        },
        '.cm-activeLineGutter': {
          backgroundColor: isDark ? 'rgba(99, 102, 241, 0.14)' : 'rgba(79, 70, 229, 0.09)',
          color: isDark ? '#c7d2fe' : '#312e81',
        },
        '&.cm-focused .cm-selectionBackground, ::selection': {
          backgroundColor: isDark ? 'rgba(99, 102, 241, 0.32)' : 'rgba(79, 70, 229, 0.2)',
        },
        '.cm-lintRange-error': {
          backgroundImage: 'none',
          borderBottom: '2px wavy #fb7185',
        },
        '.cm-lintRange-warning': {
          backgroundImage: 'none',
          borderBottom: '2px wavy #fbbf24',
        },
      },
      { dark: isDark }
    ),
    syntaxHighlighting(isDark ? darkHighlight : lightHighlight),
  ];
}

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  diagnostics?: SyntaxDiagnostic[];
  theme: 'dark' | 'light';
  onRun?: () => void;
  readOnly?: boolean;
  ariaLabel?: string;
}

export function CodeEditor({
  value,
  onChange,
  diagnostics = [],
  theme,
  onRun,
  readOnly = false,
  ariaLabel = 'Editor de código Python',
}: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompRef = useRef(new Compartment());
  const readOnlyCompRef = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  const internalValueRef = useRef(value);

  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  useEffect(() => {
    if (!hostRef.current) return;

    const runShortcut = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRunRef.current?.();
          return true;
        },
      },
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        bracketMatching(),
        closeBrackets(),
        indentOnInput(),
        indentUnit.of('    '),
        python(),
        autocompletion(),
        runShortcut,
        keymap.of([indentWithTab, ...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap]),
        themeCompRef.current.of(makeTheme(theme === 'dark')),
        readOnlyCompRef.current.of(EditorState.readOnly.of(readOnly)),
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel, spellcheck: 'false' }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const doc = update.state.doc.toString();
            internalValueRef.current = doc;
            onChangeRef.current(doc);
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Intentionally mounted once per instance; prop updates are synchronized below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external value changes (e.g., switching exercises or resetting starter code)
  useEffect(() => {
    const view = viewRef.current;
    if (!view || value === internalValueRef.current) return;
    internalValueRef.current = value;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
    });
  }, [value]);

  // Sync theme reactively via Compartment
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompRef.current.reconfigure(makeTheme(theme === 'dark')),
    });
  }, [theme]);

  // Sync readOnly
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: readOnlyCompRef.current.reconfigure(EditorState.readOnly.of(readOnly)),
    });
  }, [readOnly]);

  // Push inline lint diagnostics
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const doc = view.state.doc;
    const cmDiagnostics: Diagnostic[] = [];

    for (const d of diagnostics) {
      const lineIdx = Math.max(1, Math.min(doc.lines, d.line));
      const lineObj = doc.line(lineIdx);
      const from = Math.min(lineObj.to, lineObj.from + Math.max(0, d.column - 1));
      const endLineIdx = Math.max(lineIdx, Math.min(doc.lines, d.endLine ?? lineIdx));
      const endLineObj = doc.line(endLineIdx);
      let to = Math.min(endLineObj.to, endLineObj.from + Math.max(0, (d.endColumn ?? d.column + 1) - 1));
      if (to <= from) {
        to = Math.min(doc.length, lineObj.to > from ? lineObj.to : from);
      }
      cmDiagnostics.push({
        from,
        to,
        severity: d.severity === 'error' ? 'error' : 'warning',
        message: `${d.explanationEs} ${d.suggestionEs ? '💡 ' + d.suggestionEs : ''}`,
      });
    }

    view.dispatch(setDiagnostics(view.state, cmDiagnostics));
  }, [diagnostics, value]);

  return <div ref={hostRef} style={{ height: '100%', width: '100%', minHeight: 0 }} />;
}
