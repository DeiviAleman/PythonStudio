# Guía de Estilo Visual — Editorial Técnico Moderno

Especificación visual general y reutilizable para aplicaciones web modernas con foco en **lectura cómoda, claridad estructural y alto contraste**. Incluye **modo oscuro por defecto** y **modo claro conmutable**, sin acoplarse a ningún dominio o producto en particular.

---

## 1. Dirección estética y principios

- **Personalidad:** Limpia, serena, precisa y contemporánea (inspirada en documentación editorial moderna y herramientas profesionales).
- **Superficies en capas:** La jerarquía visual se construye principalmente mediante **saltos sutiles de luminosidad** y **bordes finos de `1px`**, evitando sombras pesadas o recargadas.
- **Contraste equilibrado:** Fondos neutros en gama *slate* fría con texto de alto contraste, y acentos cromáticos reservados únicamente para acciones, navegación activa y estados semánticos.
- **Dualidad claro / oscuro:** Oscuro como experiencia principal y claro igual de cuidado, manteniendo la misma jerarquía de planos y relaciones de contraste.
- **Movimiento contenido:** Transiciones breves y discretas (`80ms–260ms ease`) con soporte automático para `prefers-reduced-motion`.

---

## 2. Sistema de color y superficies

### 2.1 Fondos, elevación y bordes

| Token CSS | Función | Modo Oscuro | Modo Claro |
| --- | --- | --- | --- |
| `--bg` | Lienzo general de la página | `#0b0f17` | `#f8fafc` |
| `--surface` | Plano principal (barra superior, sidebar, tarjetas, modales) | `#111827` | `#ffffff` |
| `--surface-2` | Plano secundario (contenedores internos, chips, campos, headers de tarjeta) | `#172033` | `#f1f5f9` |
| `--surface-3` | Plano terciario (pistas de progreso y estados sutiles) | `#1e293b` | `#e2e8f0` |
| `--border` | Separador sutil entre planos | `#1f2937` | `#e2e8f0` |
| `--border-strong` | Borde enfatizado (botones secundarios, hover, modales, controles) | `#334155` | `#cbd5e1` |

### 2.2 Jerarquía de texto

| Token CSS | Función | Modo Oscuro | Modo Claro |
| --- | --- | --- | --- |
| `--text` | Títulos, cuerpo principal y etiquetas clave | `#f1f5f9` | `#0f172a` |
| `--text-muted` | Subtítulos, descripciones y navegación inactiva | `#94a3b8` | `#475569` |
| `--text-subtle` | Metadatos, breadcrumbs, etiquetas auxiliares | `#64748b` | `#64748b` |

### 2.3 Acentos principales y semánticos

Cada acento tiene un tono principal para texto/bordes/iconos y una variante translúcida (`-soft`) para fondos de etiquetas, alertas y estados activos.

| Rol | Token | Modo Oscuro | Modo Claro | Fondo `-soft` (Oscuro / Claro) |
| --- | --- | --- | --- | --- |
| **Marca / Acento** | `--accent` | `#818cf8` | `#4f46e5` | `rgba(129, 140, 248, 0.15)` / `rgba(79, 70, 229, 0.10)` |
| **Hover de marca** | `--accent-hover` | `#6366f1` | `#4338ca` | — |
| **Éxito** | `--success` | `#34d399` | `#059669` | `rgba(52, 211, 153, 0.14)` / `rgba(5, 150, 105, 0.10)` |
| **Advertencia** | `--warn` | `#fbbf24` | `#d97706` | `rgba(251, 191, 36, 0.14)` / `rgba(217, 119, 6, 0.12)` |
| **Error** | `--error` | `#fb7185` | `#e11d48` | `rgba(251, 113, 133, 0.14)` / `rgba(225, 29, 72, 0.10)` |

### 2.4 Botones sólidos y gradientes sutiles

- **Acción primaria:** fondo `#4f46e5`, hover `#4338ca`, texto `#ffffff`.
- **Acción de confirmación / éxito:** fondo `#059669`, hover `#047857`, texto `#ffffff`.
- **Acción destructiva:** fondo `#e11d48`, hover `#be123c`, texto `#ffffff`.
- **Gradiente de identidad (logotipo / sello de marca):** `linear-gradient(135deg, #6366f1, #4f46e5)` con sombra suave `0 2px 8px rgba(99, 102, 241, 0.35)`.
- **Gradiente de progreso:** `linear-gradient(90deg, #6366f1, #10b981)`.
- **Resplandor ambiental (sección Hero):**
  ```css
  background:
    radial-gradient(circle at 12% 18%, rgba(99, 102, 241, 0.14), transparent 48%),
    radial-gradient(circle at 90% 85%, rgba(16, 185, 129, 0.10), transparent 45%),
    var(--surface);
  ```

---

## 3. Tipografía y ritmo visual

- **Familia principal (UI y lectura):** `Inter` (`400`, `500`, `600`, `700`) con fallbacks nativos del sistema.
- **Familia monoespaciada (opcional para datos, etiquetas o valores técnicos):** `JetBrains Mono` (`400`, `500`, `600`).

```css
--font-sans: 'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
--font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
```

### Escala y reglas tipográficas

| Elemento | Tamaño | Peso | Interlineado / Tracking |
| --- | --- | --- | --- |
| Título Hero | `clamp(24px, 3vw, 34px)` | `700` | `1.25` / `-0.02em` |
| Título de página | `clamp(24px, 3vw, 30px)` | `700` | `1.25` / `-0.02em` |
| Título de sección (`h2`) | `19px–20px` | `650–700` | `1.25` / `-0.02em` |
| Título de tarjeta (`h3`) | `16px` | `600` | `1.25` / `-0.02em` |
| Cuerpo base (`body`) | `14.5px` | `400` | `1.6` (lectura larga: `1.7`) |
| Botones / navegación | `13px–13.5px` | `500` | Normal |
| Badges / etiquetas | `11.5px–12px` | `600` | `+0.01em` (uppercase micro-labels: `11px`, `+0.04em`) |
| Cifras, KPIs y contadores | Variable | `700` | `font-variant-numeric: tabular-nums` |

---

## 4. Espaciado, proporciones y breakpoints

### Medidas estructurales

| Variable | Valor | Aplicación |
| --- | --- | --- |
| `--topbar-height` | `58px` | Barra de navegación superior fija |
| `--sidebar-width` | `288px` | Panel lateral de navegación |
| Ancho máx. vistas amplias | `1160px` | Dashboards, grillas, resúmenes |
| Ancho máx. vistas de lectura | `820px` | Artículos, guías, formularios largos |
| Padding de página (escritorio) | `28px 24px 64px` | Respiración generosa arriba y abajo |
| Grid de tarjetas | `repeat(auto-fill, minmax(330px, 1fr))` | Con separación `gap: 16px` |

### Escala de radios de borde

| Token | Valor | Uso típico |
| --- | --- | --- |
| `--radius-sm` | `6px` | Botones, chips, inputs compactos |
| `--radius-md` | `10px` | Cajas destacadas, alertas, bloques internos |
| `--radius-lg` | `14px` | Tarjetas de contenido y paneles |
| `--radius-xl` | `18px` | Contenedor Hero y modales |
| Píldora | `999px` | Navegación en tabs/pills, badges, barras de progreso |

### Sombras discretas

```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.08);
--shadow-md: 0 6px 20px rgba(0, 0, 0, 0.16);
```

### Breakpoints responsive

- **Tablet (`<= 960px`):** El Hero pasa de 2 columnas a 1; los layouts divididos en paralelo se apilan verticalmente y se ocultan los tiradores de redimensionado; los textos secundarios de estado en la barra superior se simplifican a icono/indicador.
- **Móvil (`<= 680px`):** Barra superior más compacta (`padding: 0 10px`, `gap: 6px`), se ocultan indicadores no esenciales en el header, el sidebar se transforma en panel lateral fijo superpuesto con `--shadow-md`, y los márgenes de lectura se reducen (`18px 16px 64px`).

---

## 5. Lenguaje visual de componentes generales

- **Barra superior:** Fija (`58px`), fondo `--surface`, borde inferior `1px solid --border`. Agrupa marca a la izquierda, navegación centrada y utilidades/controles a la derecha.
- **Navegación tipo pill:** Contenedor redondeado (`999px`) en `--surface-2` con borde `--border` y padding `3px`. El enlace activo se eleva con fondo `--surface`, texto `--text` y `--shadow-sm`.
- **Tarjetas (Cards):** Fondo `--surface`, borde `1px solid --border`, radio `14px`, padding `20px`. En hover, el borde se fortalece (`--border-strong`) y sube sutilmente `translateY(-1px)`.
- **Hero principal:** Grid asimétrico (`1.45fr 1fr`, `gap: 24px`, padding `28px`, radio `18px`) combinando mensaje/CTAs a la izquierda y cuadrícula `2×2` de métricas en `--surface-2` a la derecha.
- **Botones:**
  - *Secundario (por defecto):* `--surface` + borde `1px solid --border-strong`; hover a `--surface-2`.
  - *Primario / Éxito / Peligro:* fondo sólido semántico con texto blanco.
  - *Estados:* `active` baja `translateY(1px)`; `disabled` reduce opacidad a `0.55`.
- **Badges y chips:** `border-radius: 999px` para estados (`accent`, `success`, `warn`, `error`, `neutral`) con fondo `-soft` y texto del tono sólido correspondiente.
- **Alertas y cajas destacadas (Callouts):** Fondo `-soft` y **borde izquierdo de `3px`** del color semántico, radio `10px`, padding `14px 16px`, icono alineado arriba a la izquierda.
- **Pestañas de panel (Tabs):** Borde inferior de `2px` transparente; la pestaña activa usa `--accent` tanto en texto como en el subrayado inferior.
- **Modales (`<dialog>` nativo):** Radio `18px`, ancho máximo `min(560px, calc(100vw - 2rem))`, borde `--border-strong`, sombra `--shadow-md`, encabezado y pie separados por `1px solid --border`. Fondo `::backdrop` en `rgba(2, 6, 23, 0.68)` con `backdrop-filter: blur(4px)`. Solo se aplica `display: flex` dentro de `dialog[open]`, con `overscroll-behavior: contain` en el modal y su backdrop.
- **Microinteracciones y accesibilidad:**
  - Transiciones cortas: `140ms–150ms ease` en color/fondo/borde, `80ms ease` en press, `260ms ease` en barras de progreso.
  - Anillo de foco visible en toda la app: `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`.
  - Scrollbars estilizados con `scrollbar-color: var(--scrollbar-thumb) var(--scrollbar-track)` y fallback `::-webkit-scrollbar` de `10px`.
  - Clase utilitaria `.sr-only` para accesibilidad y bloque global `@media (prefers-reduced-motion: reduce)`.

---

## 6. Base CSS lista para copiar y pegar

### `tokens.css` (agnóstico a cualquier proyecto)

```css
:root {
  /* Paleta base clara */
  --bg-light: #f8fafc;
  --surface-light: #ffffff;
  --surface-2-light: #f1f5f9;
  --surface-3-light: #e2e8f0;
  --border-light: #e2e8f0;
  --border-strong-light: #cbd5e1;
  --text-light: #0f172a;
  --text-muted-light: #475569;
  --text-subtle-light: #64748b;

  /* Paleta base oscura */
  --bg-dark: #0b0f17;
  --surface-dark: #111827;
  --surface-2-dark: #172033;
  --surface-3-dark: #1e293b;
  --border-dark: #1f2937;
  --border-strong-dark: #334155;
  --text-dark: #f1f5f9;
  --text-muted-dark: #94a3b8;
  --text-subtle-dark: #64748b;

  /* Acentos semánticos */
  --accent-light: #4f46e5;
  --accent-dark: #818cf8;
  --accent-hover-light: #4338ca;
  --accent-hover-dark: #6366f1;
  --accent-soft-light: rgba(79, 70, 229, 0.1);
  --accent-soft-dark: rgba(129, 140, 248, 0.15);

  --success-light: #059669;
  --success-dark: #34d399;
  --success-soft-light: rgba(5, 150, 105, 0.1);
  --success-soft-dark: rgba(52, 211, 153, 0.14);

  --warn-light: #d97706;
  --warn-dark: #fbbf24;
  --warn-soft-light: rgba(217, 119, 6, 0.12);
  --warn-soft-dark: rgba(251, 191, 36, 0.14);

  --error-light: #e11d48;
  --error-dark: #fb7185;
  --error-soft-light: rgba(225, 29, 72, 0.1);
  --error-soft-dark: rgba(251, 113, 133, 0.14);

  --scrollbar-track-light: #f1f5f9;
  --scrollbar-track-dark: #0f172a;
  --scrollbar-thumb-light: #94a3b8;
  --scrollbar-thumb-dark: #475569;

  /* Fallbacks previos a light-dark() */
  --bg: var(--bg-light);
  --surface: var(--surface-light);
  --surface-2: var(--surface-2-light);
  --surface-3: var(--surface-3-light);
  --border: var(--border-light);
  --border-strong: var(--border-strong-light);
  --text: var(--text-light);
  --text-muted: var(--text-muted-light);
  --text-subtle: var(--text-subtle-light);
  --accent: var(--accent-light);
  --accent-hover: var(--accent-hover-light);
  --accent-soft: var(--accent-soft-light);
  --success: var(--success-light);
  --success-soft: var(--success-soft-light);
  --warn: var(--warn-light);
  --warn-soft: var(--warn-soft-light);
  --error: var(--error-light);
  --error-soft: var(--error-soft-light);
  --scrollbar-track: var(--scrollbar-track-light);
  --scrollbar-thumb: var(--scrollbar-thumb-light);

  @media (prefers-color-scheme: dark) {
    --bg: var(--bg-dark);
    --surface: var(--surface-dark);
    --surface-2: var(--surface-2-dark);
    --surface-3: var(--surface-3-dark);
    --border: var(--border-dark);
    --border-strong: var(--border-strong-dark);
    --text: var(--text-dark);
    --text-muted: var(--text-muted-dark);
    --text-subtle: var(--text-subtle-dark);
    --accent: var(--accent-dark);
    --accent-hover: var(--accent-hover-dark);
    --accent-soft: var(--accent-soft-dark);
    --success: var(--success-dark);
    --success-soft: var(--success-soft-dark);
    --warn: var(--warn-dark);
    --warn-soft: var(--warn-soft-dark);
    --error: var(--error-dark);
    --error-soft: var(--error-soft-dark);
    --scrollbar-track: var(--scrollbar-track-dark);
    --scrollbar-thumb: var(--scrollbar-thumb-dark);
  }

  @supports (color: light-dark(white, black)) {
    --bg: light-dark(var(--bg-light), var(--bg-dark));
    --surface: light-dark(var(--surface-light), var(--surface-dark));
    --surface-2: light-dark(var(--surface-2-light), var(--surface-2-dark));
    --surface-3: light-dark(var(--surface-3-light), var(--surface-3-dark));
    --border: light-dark(var(--border-light), var(--border-dark));
    --border-strong: light-dark(var(--border-strong-light), var(--border-strong-dark));
    --text: light-dark(var(--text-light), var(--text-dark));
    --text-muted: light-dark(var(--text-muted-light), var(--text-muted-dark));
    --text-subtle: light-dark(var(--text-subtle-light), var(--text-subtle-dark));
    --accent: light-dark(var(--accent-light), var(--accent-dark));
    --accent-hover: light-dark(var(--accent-hover-light), var(--accent-hover-dark));
    --accent-soft: light-dark(var(--accent-soft-light), var(--accent-soft-dark));
    --success: light-dark(var(--success-light), var(--success-dark));
    --success-soft: light-dark(var(--success-soft-light), var(--success-soft-dark));
    --warn: light-dark(var(--warn-light), var(--warn-dark));
    --warn-soft: light-dark(var(--warn-soft-light), var(--warn-soft-dark));
    --error: light-dark(var(--error-light), var(--error-dark));
    --error-soft: light-dark(var(--error-soft-light), var(--error-soft-dark));
    --scrollbar-track: light-dark(var(--scrollbar-track-light), var(--scrollbar-track-dark));
    --scrollbar-thumb: light-dark(var(--scrollbar-thumb-light), var(--scrollbar-thumb-dark));
  }

  /* Tipografía */
  --font-sans: 'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  /* Estructura, radios y sombras */
  --topbar-height: 58px;
  --sidebar-width: 288px;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 18px;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 6px 20px rgba(0, 0, 0, 0.16);

  /* Esquema de color reactivo a <meta name="color-scheme"> */
  color-scheme: light dark;
  accent-color: var(--accent);
  scrollbar-color: var(--scrollbar-thumb) var(--scrollbar-track);

  &:has(> head > meta[name="color-scheme"][content="dark"]) {
    color-scheme: dark;
  }

  &:has(> head > meta[name="color-scheme"][content="light"]) {
    color-scheme: light;
  }
}

/* Fallback de scrollbar para navegadores sin scrollbar-color */
@supports not (scrollbar-color: auto) {
  ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }
  ::-webkit-scrollbar-track {
    background: var(--scrollbar-track);
  }
  ::-webkit-scrollbar-thumb {
    background: var(--scrollbar-thumb);
    border-radius: 999px;
    border: 2px solid var(--scrollbar-track);
  }
}
```
