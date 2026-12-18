# NASA Space Dashboard

Dashboard interactivo que consume fuentes públicas de la NASA (NASA Image of the Day, NeoWs y los feeds de imágenes en bruto de JPL) para explorar la imagen del día de la NASA, fotos tomadas por los rovers en Marte, y asteroides cercanos a la Tierra.

## Vista previa

![Panel completo en escritorio: resumen, fotos de Marte, Imagen del Día y asteroide peligroso más cercano](./docs/screenshot-desktop.png)

| Fotos de Marte                                                                               | Asteroides cercanos                                                                    |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| ![Galería de fotos de Curiosity con filtros por tipo de cámara](./docs/screenshot-rover.png) | ![Gráfico de acercamientos por día y tabla de asteroides](./docs/screenshot-neows.png) |

<img src="./docs/screenshot-mobile.png" alt="Vista móvil con resumen deslizable, Imagen del Día compacta y pestañas Marte / Asteroides" width="320">

## Stack

- **Vite + React + TypeScript**
- **TanStack Query** — manejo de fetch, cache y estados de carga/error
- **Recharts** — visualización de datos (acercamientos de asteroides por día)
- **yet-another-react-lightbox** — galería de fotos de Mars Rover
- **CSS Modules** — estilos aislados por componente
- **Vitest** — testing unitario
- **Playwright** — verificación visual y de accesibilidad durante desarrollo

## Features

### Interfaz

Un panel de una sola pantalla, pensado para ver lo importante sin hacer scroll:

- **Barra superior fija** con navegación a las secciones (resalta la visible) y **una fecha global** para todo el panel, con botones de día anterior/siguiente y atajo a "Hoy".
- **Resumen**: cuatro cifras clave (asteroides cercanos, potencialmente peligrosos, acercamiento más próximo y fotos de Marte del día). Cada tarjeta lleva a su sección.
- **Dos columnas en escritorio**: Marte como contenido principal; la imagen del día y el asteroide peligroso más cercano como complemento lateral. Los asteroides ocupan el ancho completo debajo.
- **En móvil**: el resumen se desliza horizontalmente, la imagen del día pasa a una tarjeta compacta y Marte/Asteroides se alternan con pestañas en vez de apilarse.

### NASA Image of the Day

Una fotografía seleccionada por la NASA cada día hábil, según la fecha global del panel. En fines de semana y feriados se muestra la imagen anterior más reciente. Hacer clic en la imagen la abre en resolución completa.

Los datos vienen del feed RSS oficial (`www.nasa.gov/feeds/iotd-feed/`), que no requiere API key y permite CORS. El feed solo incluye las últimas 60 imágenes (unos tres meses) y no se puede paginar, así que para fechas anteriores la tarjeta lo indica. Las imágenes se piden redimensionadas (`?w=1200`) porque los originales pueden pesar varios MB.

Esta sección reemplaza a Astronomy Picture of the Day (APOD): su endpoint en `api.nasa.gov` responde 503, y muchos días APOD publica gráficos o diagramas en vez de fotografías.

### Mars Rover Photos

Galería de fotos tomadas por los rovers Curiosity y Perseverance en la fecha del panel (UTC). Muestra una vista previa de 5 fotos que se expande a las primeras 50 del día, filtros por tipo de cámara (navegación, peligros, ciencia y color) y lightbox para verlas en detalle. Si el día aún no tiene fotos, ofrece ir al día anterior.

Las fotos vienen de los feeds de imágenes en bruto de JPL (`mars.nasa.gov/api/v1/raw_image_items` para Curiosity y `mars.nasa.gov/rss/api` para Perseverance), que no requieren API key. La antigua Mars Rover Photos API (`api.nasa.gov/mars-photos`) fue dada de baja y responde 404.

### Asteroides cercanos (NeoWs)

Asteroides que se acercan a la Tierra en los 8 días desde la fecha del panel: un gráfico de acercamientos por día (en ámbar los días con alguno potencialmente peligroso) y una tabla ordenada por distancia, con vista "Más cercanos" o solo "Peligrosos". Las distancias se expresan en DL (distancia Tierra–Luna, 384.400 km).

Es la única fuente que requiere API key. El navegador no llama a `api.nasa.gov` directamente: pide `/api/neows`, un proxy en el servidor que agrega la key, valida el rango de fechas (máximo 7 días) y borra la key de los enlaces que NASA devuelve en la respuesta. En producción es una función de Vercel (`api/neows.ts`); en desarrollo, un middleware de Vite (`vite.config.ts`). Ambos usan la misma lógica de `server/neowsProxy.ts`.

## Cómo correrlo localmente

1. Clonar el repositorio

   ```bash
   git clone <url-del-repositorio>
   cd nasa-space-dashboard
   ```

2. Instalar dependencias

   ```bash
   npm install
   ```

3. Obtener una API key gratuita de NASA en [api.nasa.gov](https://api.nasa.gov) (solo la usa la sección de asteroides)

4. Crear un archivo `.env` en la raíz con:

   ```
   NASA_API_KEY=tu_key_aca
   ```

   Sin el prefijo `VITE_`: la key solo la lee el servidor de desarrollo y nunca se incluye en el JavaScript del navegador.

5. Correr el proyecto
   ```bash
   npm run dev
   ```

## Deploy en Vercel

El proyecto está listo para Vercel: detecta Vite automáticamente y publica `api/neows.ts` como función.

1. En [vercel.com](https://vercel.com), **Add New → Project** e importar este repositorio de GitHub.
2. En **Environment Variables**, agregar `NASA_API_KEY` con la API key de NASA.
3. **Deploy**.

Cada push a `main` publica en producción, y cada push a otra rama o pull request genera una vista previa. Las respuestas del proxy se cachean una hora en el CDN de Vercel (`s-maxage=3600`), así que muchas visitas para la misma fecha consumen una sola petición a NASA.

## Decisiones técnicas

- **TanStack Query sobre `useState`/`useEffect` manual**: simplifica el manejo de cache, estados de carga/error y revalidación entre las tres APIs consumidas.
- **CSS Modules + tokens de diseño centralizados**: la paleta y el sistema de espaciado viven en `tokens.ts` y se exponen como CSS custom properties en `global.css`, evitando valores hardcodeados repetidos entre componentes.
- **Manejo cuidadoso de zonas horarias**: las fechas se calculan con componentes de fecha local en vez de `toISOString()` (que convierte a UTC), evitando bugs de "día equivocado" al consultar las APIs de la NASA.
- **Recharts con colores desde `tokens.ts`, no CSS variables**: los atributos SVG que usa la librería no siempre resuelven bien `var(--...)`, así que los colores del gráfico se toman directo de la fuente de tokens en TypeScript.
- **Proxy para la API key**: en una app estática cualquier variable `VITE_*` termina visible en el bundle; con el proxy de `/api/neows` la key queda solo en el servidor.
- **Normalización de las fotos de Marte**: cada rover usa un feed de JPL con un formato distinto; `src/lib/marsRawImages.ts` los convierte a un único tipo `MarsRoverPhoto`, así los componentes no dependen de la fuente.
- **Accesibilidad**: estados de foco visibles y consistentes en todos los elementos interactivos (navegación por teclado), verificados explícitamente durante el desarrollo.
- **Diseño responsive sin breakpoints rígidos**: grillas con `auto-fill`/`minmax` y comportamiento adaptativo en gráficos, en vez de reglas fijas por dispositivo.

## Próximos pasos

- Paginar las fotos de Marte más allá de las primeras 50 del día
- Ordenar la tabla de asteroides por columna
- Tests end-to-end más completos con Playwright
- Modo de comparación de fechas en NeoWs
