# CLAUDE.md — ui-kit

## Mandamiento: Sistema de Espaciado (LEY, no sugerencia)

Fuente unica de verdad: https://atlassian.design/foundations/spacing

Toda decision de `padding`, `margin` o `gap` en este proyecto DEBE usar los
tokens de espaciado definidos abajo. **Prohibido** usar valores arbitrarios
(`px-[22px]`, `py-2.5`, `mb-4`, `gap-10`, etc.) para espaciado. Si un valor no
calza exacto con un token, se redondea al token mas cercano — nunca se inventa
un valor intermedio.

### Base unit: 8px

| Token CSS (`--spacing-*`) | Clase Tailwind | Px | Uso |
|---|---|---|---|
| `--spacing-025` | `p-025` / `gap-025` / etc. | 2px | espacios minimos |
| `--spacing-050` | `-050` | 4px | espacios muy pequenos |
| `--spacing-075` | `-075` | 6px | espacios pequenos |
| `--spacing-100` | `-100` | 8px | **token base** — icono+texto, padding compacto (badges, inputs, celdas) |
| `--spacing-150` | `-150` | 12px | medianos — padding botones, separacion items densos |
| `--spacing-200` | `-200` | 16px | medianos |
| `--spacing-250` | `-250` | 20px | medianos-grandes |
| `--spacing-300` | `-300` | 24px | medianos-grandes — padding cards, gaps entre secciones chicas |
| `--spacing-400` | `-400` | 32px | grandes |
| `--spacing-500` | `-500` | 40px | grandes — padding horizontal de secciones full-bleed |
| `--spacing-600` | `-600` | 48px | muy grandes |
| `--spacing-800` | `-800` | 64px | extra grandes — padding vertical de hero/dark sections |
| `--spacing-1000` | `-1000` | 80px | maximo — separacion entre bloques de pagina |

Definidos en [src/styles/tokens.css](src/styles/tokens.css) bajo `@theme` como
`--spacing-*`, lo que habilita automaticamente en Tailwind v4 las clases
`p-100`, `px-500`, `gap-200`, `mb-300`, etc. con match exacto (no arbitrario).

### Tres rangos de uso (aplicar segun la reference)

1. **0–8px** (`space-025` a `space-100`): separacion icono-texto, padding de
   componentes compactos (badge, icon button, celda de tabla), separacion
   entre elementos repetitivos, padding interno de inputs.
2. **12–24px** (`space-150` a `space-300`): padding de componentes grandes
   (botones), espacio entre avatar/icono grande y contenido, separacion
   vertical dentro de tarjetas.
3. **32–80px** (`space-400` a `space-1000`): espacio entre bloques de pagina,
   separacion entre secciones grandes (hero, dark section, lavender band).

### Do's

- Agrupar elementos similares con el MISMO token de espaciado (tablas,
  grids de cards, listas de badges).
- Elementos relacionados van cerca (token chico); elementos de secciones
  distintas van lejos (token grande) — la distancia comunica relacion.
- Usar jerarquia de espacio en blanco para indicar importancia, no solo
  tamano de fuente.

### Don'ts

- Nunca un valor de padding/margin/gap fuera de la tabla de tokens.
- Nunca mezclar tokens de espaciado distintos para elementos que deberian
  verse agrupados por igual.
- Nunca asumir que "se ve bien" reemplaza medir contra la tabla — si no esta
  en la tabla, no se usa.

### Excepcion explicita

Dimensiones fijas de elementos decorativos (tamano de icono SVG, ancho de un
boton circular de play, grosor de un borde triangular del logo) NO son
"espaciado" — son tamano de componente. Esas si pueden usar valores libres
cuando el diseno de marca (ver contexto de estilo Atlassian del proyecto) lo
exige literalmente.

---

## Mandamiento: Foundations completo (LEY — https://atlassian.design/foundations)

Regla de alcance, sin excepcion:

- **Componentes de producto/UI** (Button, Card, Badge, TextField, Select,
  Dialog, Drawer, Snackbar, Tooltip, Accordion, Paper, AppBar, Table, List,
  Chip, Avatar, etc. — todo lo que vive en `src/components/` salvo el bloque
  de marca) → obedecen **foundations al pie de la letra**. Nada de valores
  "que se ven bien".
- **Bloques de marca/marketing** (`HeroBanner`, `LavenderBand`, `DarkSection`,
  `EditorialHeadline`, `ProductScreenshotCard`, `VideoBlock`, `Navbar`) →
  siguen la guia de estilo Atlassian de marca (pill buttons, radius 20-28px,
  tipografia display) porque son piezas editoriales, no componentes de
  producto. Sus tokens de radius usan el prefijo `--radius-brand-*` para que
  nunca se confundan con los de foundations.

### Radius — https://atlassian.design/foundations/radius

| Token | Px | Uso |
|---|---|---|
| `radius-xsmall` | 2px | detalles chicos: checkboxes, avatar-badge |
| `radius-small` | 4px | Badge/Lozenge, Tooltip, ImageList thumbs |
| `radius-medium` | 6px | Button, TextField, Select trigger, ToggleButton, ButtonGroup |
| `radius-large` | 8px | Card, Paper, Accordion, Select/Autocomplete popup, Snackbar |
| `radius-xlarge` | 12px | Dialog, modales |
| `radius-xxlarge` | 16px | reproductores de video |
| `radius-full` | 999px | Avatar, Chip, NotificationBadge, Switch, Progress |

**Prohibido:** `radius.full` en algo que no sea circular/pill. Botones NUNCA
son pill en componentes de producto (eso es exclusivo del CTA de marca en
`HeroBanner`... y ni ahi — `Button` es un solo componente compartido, asi que
hoy es `radius-medium` en todos lados, sin excepcion).

### Elevacion — https://atlassian.design/foundations/elevation

Dos unicos pairings validos, nunca mezclar surface/shadow de niveles distintos:

- **Raised** (`shadow-raised`): tarjetas que se pueden mover o destacar
  puntualmente (`Paper`). El `Card` generico va **sin sombra**, solo borde
  — es superficie *default*, no *raised* (regla: "tarjetas planas combinadas
  con borde").
- **Overlay** (`shadow-overlay`): todo lo que flota sobre el resto de la UI
  — `Dialog`, `Drawer`, `Snackbar`, popups de `Select`/`Autocomplete`. Nunca
  usar `shadow-raised` ahi.
- **Sunken**: no implementado aun — reservado para futuros contenedores tipo
  columna Kanban. Nunca ponerlo sobre raised/overlay.

### Border — https://atlassian.design/foundations/border

- `border-width` (1px): borde default de cualquier componente.
- `border-width-selected` (2px): tab activo, step activo — ya aplicado en
  `Tabs` (`border-b-2`) y `Stepper` (`border-2`).
- `border-width-focused` (2px): foco de teclado. Implementado como
  `focus-visible:outline-2 focus-visible:outline-atlassian-blue` en
  `TextField` y `Autocomplete` (outline en vez de border para no mover
  layout). Cualquier input nuevo DEBE llevar este mismo patron — es requisito
  de accesibilidad, no estetico.

### Motion — https://atlassian.design/foundations/motion

- **Interaccion** (hover/press): `duration-100` (100ms). Aplicado en
  `Button`, `Tabs`, `Accordion`, `ToggleButtonGroup`, `Switch`, `Tooltip`,
  `Rating`.
- **Transicion** (entra/sale de pantalla — paneles, modales, toasts):
  `duration-[250ms]` con easing `cubic-bezier(0,0.4,0,1)` (ease-out-bold) al
  entrar. Aplicado en `Drawer` y `Snackbar`.
- Nunca animaciones largas en elementos que se disparan decenas de veces por
  dia (hover de boton, toggle) — quedan bajo 150ms sin excepcion.

### Tipografia UI — https://atlassian.design/foundations/typography

Escala nueva y **distinta** de la escala editorial de marca (`text-heading-lg`,
`text-display`, etc. — esas son solo para HeroBanner/LavenderBand/etc):

| Token | Px | Uso |
|---|---|---|
| `text-ui-heading-m` | 20px bold | titulo de AppBar, titulo de Dialog |
| `text-ui-heading-s` | 16px bold | titulo de Card |
| `text-ui-heading-l` | 24px | iconos grandes (ej. estrellas de Rating) |
| `text-ui-body-l` | 16px | uso excepcional, contenido extenso |
| `text-ui-body-m` | 14px | **default** de cualquier texto de componente |
| `text-ui-body-s` | 12px | labels, captions, texto secundario/metadata |

Regla de foundations citada tal cual: *"Body M como predeterminado en
componentes"* — por eso `text-ui-body-m` es el default en Button, Table,
List, Alert, Dialog body, Checkbox/RadioGroup, Tabs panel.

### Color — https://atlassian.design/foundations/color

Formato de token real: `color.[property].[role].[emphasis].[state]`. En este
kit se simplifico a nombres directos (`--color-success-bold`,
`--color-danger-subtle`, etc.) pero la logica de rol/enfasis se respeta:
`Alert` usa `*-subtle` de fondo + `*-bold` de texto por severidad
(info/success/warning/error) — nunca colores inventados fuera de esos 4 roles
semanticos mas `neutral`/`brand`.

### Grid — https://atlassian.design/foundations/grid

Grilla real es de 12 columnas con breakpoints (xxs a xl). El componente
`Grid` de este kit es una simplificacion (`cols` fijo 2/3/4 + `autoFit`) —
pendiente de evolucionar a los breakpoints oficiales si el proyecto lo pide.
