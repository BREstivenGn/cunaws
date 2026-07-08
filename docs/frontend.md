# `frontend/` — Sitio web (React) de la plataforma

## 1. ¿Que hay aca?

La aplicacion que ve el estudiante en el navegador: login, listado de tutores, pedido de tutoria, historial de sesiones, calificacion. No es un servidor — es un **SPA** (Single Page Application): un monton de archivos estaticos (HTML/CSS/JS) que, una vez cargados, funcionan enteramente en el navegador y hablan por HTTP con el backend serverless descrito en [`infra.md §5`](infra.md) / [`app.md §4`](app.md).

Reusa los 48 componentes visuales genericos de [`ui-kit/`](ui-kit.md) (copiados, no enlazados — ver `ui-kit.md` para el motivo).

## 2. Conceptos usados aca, explicados para principiante

**SPA (Single Page Application)** — el navegador descarga una sola vez el HTML/JS/CSS; a partir de ahi, cambiar de "pagina" (login → tutores → mis sesiones) no recarga nada del servidor, React solo reemplaza lo que cambia en pantalla. Por eso alcanza con un simple bucket S3 sirviendo archivos estaticos — no hace falta un servidor corriendo.

**React** — libreria para construir interfaces a partir de "componentes" (piezas reusables: un boton, una tarjeta, una pagina entera) que se combinan como bloques de Lego.

**Vite** — la herramienta que toma el codigo fuente (`.tsx`) y genera los archivos finales optimizados (`dist/`) que se suben a S3. `pnpm build` = "generame la version final".

**pnpm** — un gestor de paquetes de Node (como npm, pero mas rapido y con menos duplicacion de archivos). Lo pidio el usuario como requisito.

**Tailwind CSS** — en vez de escribir CSS a mano, se usan clases (`px-300`, `gap-200`) que ya estan definidas en `ui-kit/src/styles/tokens.css` — cada clase corresponde a un valor exacto (ej. `gap-300` = 24px), asi todo el proyecto usa la misma escala de espaciado sin inventar valores sueltos.

**Variable de entorno (`VITE_API_BASE_URL`)** — la URL del backend (API Gateway) no esta escrita fija en el codigo: se inyecta al momento de hacer `pnpm build`, asi el mismo codigo sirve para apuntar a distintos backends sin tocar una linea.

## 3. Como esta armado

```
frontend/
  src/
    ui-kit/            # copia local de ui-kit/ (ver ui-kit.md) + 3 componentes parcheados
    components/         # AppNavbar, TutorCard, StatusChip, ProtectedRoute — propios de esta app
    pages/               # una pagina por ruta: Landing, Login, Tutors, RequestTutoring, MySessions, RateSession, NotFound
    hooks/
      useAuth.tsx         # contexto de "sesion" mock (nombre + codigo estudiantil en localStorage, sin contrasena)
      useApi.ts            # wrapper de fetch() que arma la URL con VITE_API_BASE_URL
      useReveal.ts          # animaciones de entrada (GSAP) con soporte a prefers-reduced-motion
    App.tsx               # define las rutas (react-router-dom)
```

### 3.1 Autenticacion mock

No hay contrasena ni servicio de login real (se decidio asi para no meter Cognito en un proyecto academico de alcance acotado). `src/data/testUsers.ts` define 3 usuarios de prueba con historial ya cargado en DynamoDB (ver [`app.md §4`](app.md), `seed/demo-sessions.json`); elegis uno con un click en la pantalla de login y quedas "identificado" con ese nombre + codigo.

### 3.2 Componentes parcheados del ui-kit

`Select`, `Autocomplete` y `Rating` originales no tenian forma de leer/controlar su valor desde afuera (sin `value`/`onChange`) — un requisito real para usarlos como filtro de materia o input de calificacion. Se agregaron esos props **solo en la copia** dentro de `frontend/src/ui-kit/`, dejando `ui-kit/` original intacto. Documentado con comentarios `NOTA (copia local, no upstream)` en cada archivo tocado.

### 3.3 Un bug real que encontramos y corregimos aca

`ui-kit/src/styles/global.css` reseteaba `margin: 0` en `h1/h2/h3/p` **sin envolver en `@layer base`**. Tailwind v4 pone sus propias clases (`mb-400`, etc.) en `@layer utilities`, y el CSS sin capa (`unlayered`) siempre gana sobre CSS con capa, **sin importar la especificidad** — por eso ningun margen aplicado a un heading funcionaba nunca. Se corrigio envolviendo el reset en `@layer base`.

## 4. Como se despliega / que corre

1. `pnpm install` (una vez).
2. `.env` con `VITE_API_BASE_URL=<url del API Gateway>` (sale de `terraform output api_endpoint` en `infra/environments/frontend`).
3. `pnpm build` → genera `dist/`.
4. `aws s3 sync dist/ s3://<bucket-del-sitio> --delete` → sube los archivos.
5. Se abre directo por la URL de S3 Static Website Hosting (sin CloudFront por ahora — ver [`infra.md §5.3`](infra.md)).

Pasos completos con comandos reales en [`frontend/README.md`](frontend/README.md).

## 5. Ver en la consola AWS

Ver [`docs/06-tour-consola-aws.md`](docs/06-tour-consola-aws.md). De esta carpeta sale el contenido servido por el bucket S3 (fila 14 del checklist) — abri la URL del sitio ahi listada para ver el frontend funcionando.
