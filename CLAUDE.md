# CLAUDE.md — Vibe Fest Latam

Guía de arquitectura y convenciones del proyecto. Todo archivo nuevo debe seguir
estas reglas para mantener la app escalable, responsiva (mobile-first) y lista
para PWA. Si una regla choca con lo que pide el usuario, gana el usuario; si
cambias la arquitectura, actualiza este archivo en el mismo cambio.

## Stack

- **Vite 8** + **React 19** + **TypeScript 6** (modo `strict` implícito vía
  `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`,
  `erasableSyntaxOnly`).
- **oxlint** como linter (`.oxlintrc.json`, plugins `react`, `typescript`, `oxc`).
- **Supabase** (`@supabase/supabase-js`) como backend / BD / auth.
- CSS plano por componente (sin Tailwind, sin CSS-in-JS, sin CSS Modules).
- Sin router, sin librería de estado y sin configuración PWA todavía (ver
  "Pendientes de arquitectura").

Comandos:

```bash
npm run dev      # servidor de desarrollo
npm run build    # tsc -b && vite build  (debe pasar antes de cada PR)
npm run lint     # oxlint                (debe pasar antes de cada PR)
npm run preview  # sirve dist/
```

Variables de entorno en `.env.local` (no se versiona):
`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

## Estructura de carpetas

```
src/
├── main.tsx                 # punto de entrada: monta <App/> e importa CSS global
├── app/
│   └── App.tsx              # composición raíz: AppShell + página activa (aquí irá el router/providers)
├── pages/                   # una carpeta por pantalla/ruta
│   └── home/
│       ├── HomePage.tsx     # componente de la página
│       ├── HomeData.tsx     # tipos + contenido estático de la página
│       └── Home.css         # estilos exclusivos de la página
├── features/                # módulos de negocio autocontenidos
│   └── auth/
│       └── components/
│           ├── LoginModal.tsx
│           └── LoginModal.css
├── components/              # componentes reutilizables SIN lógica de negocio
│   ├── layout/              # estructura global (AppShell: topbar, main, tabbar)
│   └── ui/                  # piezas atómicas (Icon, y futuros Button, Card…)
├── shared/                  # código transversal no visual
│   └── api/
│       └── supabase.ts      # cliente único de Supabase
├── styles/
│   └── global.css           # tokens de diseño + reset (fuente de verdad del tema)
└── assets/                  # imágenes importadas desde código
public/                      # archivos servidos tal cual (favicon, iconos PWA, manifest)
```

### Dónde va cada archivo nuevo

| Necesito crear…                                   | Ubicación |
|---------------------------------------------------|-----------|
| Una pantalla nueva (Itinerario, Planes, Servicios…) | `src/pages/<nombre>/<Nombre>Page.tsx` + `<Nombre>.css` (+ `<Nombre>Data.ts` si tiene contenido estático) |
| Lógica de negocio (auth, reservas, planes, pagos)  | `src/features/<feature>/` con subcarpetas `components/`, `hooks/`, `services/`, `types.ts` según se necesiten |
| Un componente visual genérico reutilizable          | `src/components/ui/<Nombre>.tsx` (+ `.css`) |
| Algo del marco global (barras, menús, footer global) | `src/components/layout/` |
| Acceso a Supabase / APIs                           | `src/features/<feature>/services/<algo>Service.ts`, usando el cliente de `src/shared/api/supabase.ts` |
| Utilidades, hooks o tipos usados por 2+ features    | `src/shared/{lib,hooks,types}/` |
| Colores, fuentes, radios, espaciados               | Variables en `src/styles/global.css` (`:root`) |
| Iconos                                             | Añadir el nombre a `IconName` y su `path` en `src/components/ui/Icons.tsx` |

Reglas de dependencia (de arriba hacia abajo, nunca al revés):

```
app → pages → features → components / shared
```

- `components/` y `shared/` **no** importan de `features/` ni de `pages/`.
  (Excepción actual: `AppShell` importa `LoginModal`; aceptable porque el
  layout es el host del modal, pero no extender este patrón.)
- Una feature no importa archivos internos de otra feature; si algo se comparte,
  se mueve a `shared/` o `components/`.
- Una página no importa la `*Data` de otra página.

## Convenciones de código

### Componentes React

- Componentes funcionales con `export default function NombreComponente(...)`.
  El nombre de la función debe coincidir con el nombre del archivo
  (`HomePage.tsx` → `export default function HomePage`).
- Props tipadas con `interface <Componente>Props` justo encima del componente.
- Tipos exportables del componente con `export type` en el mismo archivo
  (ej. `export type AuthMode = 'login' | 'register'`), e importados con
  `import { type X }` / `import type { X }` (obligatorio por `verbatimModuleSyntax`).
- Estado local con `useState`; callbacks pasados a hijos con `useCallback`
  cuando el hijo los usa en `useEffect` (ver `AppShell` → `LoginModal`).
- Estado que debe compartirse entre páginas/features → Context de React dentro
  de la feature (`features/<x>/context/`), montado en `app/App.tsx`. No agregar
  librerías de estado sin acordarlo.
- Contenido estático (textos, listas, precios) **fuera del JSX**, en el archivo
  `*Data.ts` de la página o feature, con su `interface` exportada. El JSX solo
  hace `.map()` sobre esos arrays usando una `key` estable (título/nombre, no
  índice).
- Accesibilidad mínima: `type="button"` en todo `<button>` que no envía
  formulario, `aria-label` en botones de solo icono, `role="dialog"` +
  `aria-modal` + `aria-labelledby` en modales, `aria-hidden` en SVG decorativos.
- Textos de interfaz en **español**. Comentarios en español, breves, explicando
  el porqué.
- Secciones grandes de JSX se separan con comentarios
  `{/* ---------- NOMBRE SECCIÓN ---------- */}`.

### Nombres de archivo

- Componentes: `PascalCase.tsx` (`LoginModal.tsx`, `AppShell.tsx`).
- Páginas: `<Nombre>Page.tsx` dentro de `pages/<nombre-en-minúscula>/`.
- Estilos: mismo nombre que el componente, `PascalCase.css`, en la misma carpeta,
  importados al inicio del componente (`import './LoginModal.css'`).
- Datos sin JSX: `.ts` (no `.tsx`).
- Servicios: `camelCase` + sufijo (`bookingService.ts`); hooks: `useAlgo.ts`.
- Imports relativos **sin** extensión (`'../ui/Icons'`), salvo `main.tsx`.

### Estilos (CSS)

- **Mobile-first**: los estilos base son para móvil; el escritorio se añade con
  `@media (min-width: 860px)` (breakpoint único del proyecto, al final del
  archivo). Si hace falta un breakpoint intermedio, usar `600px` y documentarlo aquí.
- Nomenclatura **BEM simplificado**: bloque `.auth-modal`, elemento
  `.auth-modal__title`, modificador `.plan--featured`, estado `.is-active`.
  Prefijar las clases con el nombre del bloque/componente para evitar choques,
  porque el CSS es global.
- Usar **siempre** las variables de `global.css` (`--ink`, `--ink-soft`,
  `--paper`, `--white`, `--line`, `--sun`, `--tangerine`, `--coral`, `--turq`,
  `--sky`, `--font-display`, `--font-body`, `--radius`). No escribir colores hex
  nuevos en componentes; si hace falta uno, se agrega como token.
- No redefinir `:root`, resets ni `@import` de fuentes en CSS de componentes o
  páginas: eso vive solo en `src/styles/global.css`.
- Estilo visual de la marca: bordes `2px solid var(--ink)`, radios grandes
  (`var(--radius)` / `999px` en botones), sombra dura `6px 6px 0 var(--ink)`
  para elementos destacados, tipografía display Archivo Black.
- Variaciones de color por ítem con las clases utilitarias `tone-0…tone-4`
  (definen `--tone`).
- Respetar `env(safe-area-inset-*)` en barras fijas (notch / home indicator).
- Capas `z-index`: topbar `30`, tabbar `40`, modales `60`. Nuevas capas deben
  encajar en esta escala.
- Botones reutilizables: `.btn`, `.btn--dark`, `.btn--outline` (hoy en
  `Home.css`; al reutilizarlos fuera de Home, moverlos a `components/ui/`).

### Datos y Supabase

- Un solo cliente: `import { supabase } from '<ruta>/shared/api/supabase'`.
  Nunca llamar `createClient` en otro lugar.
- Los componentes no llaman a Supabase directamente: lo hacen a través de un
  servicio de la feature (`features/<x>/services/`) que devuelve datos tipados.
- Variables de entorno siempre con prefijo `VITE_` y leídas vía
  `import.meta.env`. Nunca commitear `.env.local` ni claves `service_role`.
- No registrar en consola datos sensibles (contraseñas, tokens).

## Pendientes de arquitectura (decidir antes de crecer)

Estos puntos aún no existen; cuando se implementen, seguir esta dirección y
actualizar esta sección:

0. **CSS global**: hoy `main.tsx` importa `src/index.css` (plantilla de Vite,
   con `#root { width: 1126px; text-align: center }` y tema morado) y **no**
   importa `src/styles/global.css`; los tokens llegan porque `Home.css` los
   duplica. Lo correcto: importar `styles/global.css` en `main.tsx`, eliminar
   `index.css` y quitar de `Home.css` el `:root`, el reset, el `@import` de
   fuentes y el bloque `.tabbar` duplicado. También sobra
   `src/components/Data.ts` (copia sin usar de `HomeData`).
1. **Router**: `react-router` con rutas declaradas en `src/app/routes.tsx`,
   páginas cargadas con `React.lazy` para dividir el bundle. Las pestañas de
   `AppShell` deben derivar su estado activo de la ruta.
2. **PWA**: `vite-plugin-pwa` en `vite.config.ts` con `manifest`
   (nombre, `theme_color` = `--sun`/`--ink`, `background_color` = `--paper`,
   iconos 192/512 y maskable en `public/`), service worker con `autoUpdate`.
   Además `index.html` con `lang="es"`, `<title>` real, `meta theme-color` y
   `viewport-fit=cover`.
3. **Fuentes**: cargar Archivo desde `index.html` (preconnect) o auto-hospedarlas
   para que funcionen offline, en lugar de `@import` en CSS.
4. **Barra inferior móvil (`.tabbar`)**: el CSS existe pero el markup aún no está
   en `AppShell`; debe reutilizar el mismo array `tabs`.

## Checklist antes de abrir un PR

- [ ] `npm run build` y `npm run lint` pasan sin errores.
- [ ] El archivo nuevo está en la carpeta que indica la tabla de arriba.
- [ ] Se ve bien en 360px de ancho y en escritorio (≥860px).
- [ ] No hay colores/fuentes fuera de los tokens ni `:root` duplicados.
- [ ] Sin `console.log` de datos de usuario.
