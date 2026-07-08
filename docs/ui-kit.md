# `ui-kit/` — Libreria de componentes visuales genericos

## 1. ¿Que hay aca?

Un proyecto React aparte, independiente del resto (no forma parte del backend ni se despliega en AWS), con **48 componentes visuales genericos** (Button, Card, TextField, Dialog, Navbar, Table, Rating, etc.) siguiendo al pie de la letra el sistema de diseno de Atlassian ([atlassian.design/foundations](https://atlassian.design/foundations)). No tiene logica de negocio de tutorias — son piezas de UI reusables, como un catalogo de Lego.

`frontend/` (la web real de la plataforma) **copia** estos componentes en vez de importarlos como dependencia — ver §3 para el motivo.

## 2. Conceptos usados aca, explicados para principiante

**Design System (sistema de diseno)** — un conjunto de reglas y componentes ya hechos (colores, espaciados, tipografias, botones, tarjetas) para que toda una aplicacion se vea consistente, en vez de que cada pantalla invente su propio estilo. Atlassian (la empresa de Jira/Trello/Confluence) publica el suyo publicamente, y este proyecto lo sigue como referencia.

**Design Token** — un valor con nombre en vez de un numero suelto: en lugar de escribir `padding: 24px` en 10 lugares distintos, se define **un solo lugar** (`--spacing-300: 24px` en `src/styles/tokens.css`) y se usa `gap-300` en todos lados. Si manana cambia el valor, cambia en un solo lugar y se actualiza toda la app.

**Componente generico vs. componente de producto** — un `Button` generico no sabe nada de "tutorias" ni "CUN", solo sabe ser un boton bonito y consistente. La logica de negocio (que pasa cuando lo clickeas) vive afuera, en `frontend/`.

## 3. Por que `frontend/` copia el codigo en vez de importarlo

`ui-kit/package.json` tiene `"private": true` y no define `main`/`module`/`types` — es decir, **no esta armado para ser instalado como paquete** (no es algo que se pueda hacer `pnpm add ui-kit`). Convertirlo en un paquete real (o en un "workspace" de pnpm) es mas trabajo del que justifica un proyecto academico de alcance acotado. Por eso `frontend/src/ui-kit/` es una copia literal de `ui-kit/src/components` y `ui-kit/src/styles`, congelada en el momento de la copia — si `ui-kit/` cambia despues, hay que volver a copiar a mano.

## 4. Como esta armado

```
ui-kit/
  src/
    components/
      index.ts          # un solo archivo que re-exporta los 48 componentes
      Button/, Card/, TextField/, Dialog/, Navbar/, Table/, Rating/, ... (48 carpetas)
    styles/
      tokens.css          # todos los design tokens: colores, espaciado, radios, sombras, tipografia, movimiento
      global.css           # reset basico (margin, font-family por defecto)
  CLAUDE.md               # las reglas de diseno que hay que seguir "al pie de la letra" (ver abajo)
```

`CLAUDE.md` documenta, con tablas y enlaces a la documentacion oficial de Atlassian, las 6 reglas de foundations que todo componente nuevo debe cumplir: **Spacing** (escala de 8px, nunca un valor arbitrario), **Radius** (7 tamanos fijos), **Elevation/sombras** (2 niveles: raised/overlay, nunca mezclados), **Border** (1px default, 2px seleccionado/foco), **Motion** (100ms interaccion, 250ms transicion), **Typography** (escala UI separada de la escala editorial de marca).

## 5. Componentes con una limitacion real (documentada, no un capricho)

`Select`, `Autocomplete` y `Rating` originales son **no controlables**: no tienen forma de que un componente padre lea o fije su valor (`value`/`onChange`). Para un catalogo de demostracion eso alcanza, pero `frontend/` si necesita leer esos valores (filtro de materia, calificacion real) — por eso se agregaron esos props en la **copia** dentro de `frontend/src/ui-kit/`, nunca en este proyecto original. Ver [`frontend.md §3.2`](frontend.md).

## 6. Como se corre (solo como demo/catalogo, no se despliega en AWS)

```bash
cd ui-kit
pnpm install
pnpm dev      # levanta un servidor local mostrando App.tsx con los componentes
```

No requiere backend ni credenciales AWS — es 100% front-end estatico de demostracion.

## 7. Ver en la consola AWS

Esta carpeta **no se despliega en AWS** — no aparece en el tour de consola ([`docs/06-tour-consola-aws.md`](docs/06-tour-consola-aws.md)). Lo que si es visible en AWS es el resultado de usarla: el sitio en `frontend/` (fila 14 del tour) esta construido enteramente con estos componentes.
