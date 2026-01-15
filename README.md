# PlayerCompare Desktop Application

PlayerCompare es una aplicación de escritorio multiplataforma (Windows, macOS y Linux) que permite comparar estadísticas reales de futbolistas de manera sencilla. La aplicación está construida con **Tauri**, **React**, **TypeScript** y **Vite**, utiliza **SQLite** para persistencia local y ofrece un sistema de _providers_ para cargar datos de fuentes abiertas o ficheros locales. Su objetivo principal es que cualquier aficionado o analista pueda buscar jugadores, seleccionar hasta cuatro para compararlos y visualizar sus métricas normalizadas por 90 minutos o en percentiles.

## Índice

1. [Características principales](#características-principales)
2. [Arquitectura del repositorio](#arquitectura-del-repositorio)
3. [Instalación y puesta en marcha](#instalación-y-puesta-en-marcha)
4. [Uso de la aplicación](#uso-de-la-aplicación)
5. [Cómo añadir un Data Provider](#cómo-añadir-un-data-provider)
6. [Importación de datasets locales](#importación-de-datasets-locales)
7. [Tests y calidad](#tests-y-calidad)
8. [Licencia y atribución](#licencia-y-atribución)

## Características principales

- **Búsqueda y comparación de jugadores**: permite buscar jugadores y seleccionar de 2 a 4 para compararlos en una tabla y en gráficos (radar y barras). Los filtros incluyen temporada, competición, posición y minutos mínimos.
- **Normalización de métricas**: todas las métricas se pueden visualizar como totales, por 90 minutos (per 90) o como percentil dentro de la liga/posición. El per 90 es una práctica común para dar contexto a las estadísticas de jugadores, ya que ajusta los valores según los minutos jugados【168458243206671†L85-L171】. Además, los percentiles permiten comparar a un jugador con el resto de la población usando recortes del 5.º y 95.º percentil para normalizar las escalas【193742473510413†L115-L121】.
- **Gráficos interactivos**: se utilizan radar charts y bar charts para visualizar categorías agrupadas (Ataque, Creación, Pase, Defensa y Duelos). Las métricas se agrupan para que la lectura sea rápida y comparable【193742473510413†L115-L121】.
- **Exportación**: las comparaciones se pueden exportar en formato PNG y CSV con un solo clic.
- **Funcionamiento offline**: incluye un dataset de ejemplo en `data/sample` para poder utilizar la aplicación sin conexión.
- **Cache local**: las descargas de datos se almacenan en SQLite para evitar repetir peticiones y permitir limpieza de caché desde la interfaz.
- **Sistema de providers**: el proyecto soporta múltiples fuentes de datos. De fábrica se incluye un provider para **StatsBomb Open Data** (sin necesidad de API key) y otro provider para importar archivos CSV/JSON locales. También hay un esqueleto para añadir providers que utilicen APIs con key.

## Arquitectura del repositorio

El proyecto está organizado como un monorepo con **npm workspaces**:

| Carpeta                 | Descripción                                                              |
|------------------------|---------------------------------------------------------------------------|
| `/apps/desktop`        | Aplicación de escritorio construida con Tauri y React. Incluye la interfaz gráfica, componentes de búsqueda y comparación, y scripts para desarrollo y build. |
| `/packages/core`       | Biblioteca central que gestiona las métricas, normalización (per 90, percentiles) y modelos de datos. Contiene tests unitarios. |
| `/packages/providers`  | Módulos encargados de obtener y uniformizar datos de diferentes fuentes: `statsbomb`, `local-import` y `api-skeleton`. |
| `/data/sample`         | Dataset de ejemplo con estadísticas agregadas de jugadores. Permite ejecutar la app sin conexión. |
| `.github/workflows`    | Definición de la acción de CI que ejecuta lint, tests y build. |

## Instalación y puesta en marcha

### Requisitos previos

1. **Node.js ≥ 18** y **npm** instalados.
2. **Rust** y **Tauri CLI** para compilar la aplicación de escritorio.
3. **pnpm** (opcional) para manejar los workspaces. También se puede usar npm o yarn.

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/player-compare.git
cd player-compare

# Instalar dependencias de todos los paquetes
npm install

# Opcional: usar pnpm
# pnpm install
```

### Ejecución en modo desarrollo

Para lanzar solo la interfaz web (sin Tauri) y desarrollar los componentes React:

```bash
cd apps/desktop
npm run dev
```

Para lanzar la aplicación de escritorio con Tauri (utiliza el backend de Rust y empaqueta la UI):

```bash
cd apps/desktop
npm run tauri dev
```

### Construir la aplicación

Para generar un ejecutable de escritorio (Windows y Linux):

```bash
cd apps/desktop
npm run tauri build
```

Los artefactos se guardarán en `apps/desktop/src-tauri/target/release/bundle`.

### Scripts comunes

| Comando               | Ubicación           | Descripción                                                   |
|-----------------------|---------------------|---------------------------------------------------------------|
| `npm test`            | raíz                | Ejecuta los tests unitarios en los paquetes core y providers. |
| `npm run lint`        | raíz                | Ejecuta ESLint en todos los paquetes.                         |
| `npm run build`       | raíz                | Compila la app de escritorio vía Tauri.                       |
| `npm run dev`         | `apps/desktop`      | Inicia Vite con HMR para desarrollo web.                      |
| `npm run tauri dev`   | `apps/desktop`      | Inicia la app Tauri en modo desarrollo.                       |
| `npm run clean-cache` | `apps/desktop`      | Limpia la caché local de datos desde la interfaz.             |

## Uso de la aplicación

### Pantalla **Buscar**

1. Introduce el nombre o parte del nombre de un jugador en el campo de búsqueda. El autocompletado mostrará coincidencias según la temporada/competición/posición seleccionada.
2. Aplica filtros opcionales para temporada, competición, posición y minutos mínimos.
3. Pulsa “Añadir a comparación” para incluir al jugador en el panel de comparación.

### Pantalla **Comparar**

1. Selecciona entre 2 y 4 jugadores para comparar. Cada tarjeta muestra la foto (si está disponible), equipo, edad y minutos jugados.
2. Elige entre “Total”, “Por 90” o “Percentil” para cambiar la normalización de las métricas. La normalización per 90 es crucial para ajustar los valores según los minutos jugados【168458243206671†L85-L171】; los percentiles se calculan a partir de la distribución de cada métrica y se recortan en el 5.º y 95.º percentil para normalizar la escala【193742473510413†L115-L121】.
3. La tabla de métricas incluye categorías agrupadas: **Ataque**, **Creación**, **Pase**, **Defensa** y **Duelos**. Cada categoría agrupa estadísticas afines para facilitar la lectura【193742473510413†L115-L121】.
4. Los gráficos se actualizan automáticamente al cambiar la normalización o al añadir/quitar jugadores.
5. Utiliza los botones de exportación para guardar la comparación en PNG o CSV.

### Pantalla **Datasets**

Desde esta pantalla puedes:

- Ver el estado de las descargas de datos y limpiar la caché local.
- Importar un fichero CSV o JSON para añadir tus propios datos. El archivo debe contener, al menos, los campos definidos en `packages/core/src/types.ts` (consulta la documentación del provider `local-import`).
- Ver mensajes claros de error en caso de problemas de conexión, formatos incompatibles o límites de descarga.

## Cómo añadir un Data Provider

El sistema de providers facilita la incorporación de nuevas fuentes de datos manteniendo una interfaz común. Para añadir uno:

1. Crea una carpeta dentro de `packages/providers` (por ejemplo, `my-api`).
2. Implementa las funciones `getPlayers()`, `getPlayerStats(playerIds, filters)` y `searchPlayers(query, filters)` siguiendo el contrato expuesto en `packages/providers/index.ts`. Usa `StatsBomb` y `local-import` como referencia.
3. Si el provider requiere una API key, define las variables necesarias en `.env.example` y lee su valor en tiempo de ejecución. **No incluyas keys reales en el repositorio.**
4. Añade tests si tu provider realiza transformaciones o normalizaciones adicionales.
5. Actualiza la sección correspondiente del README explicando cómo configurar y utilizar el nuevo provider.

## Importación de datasets locales

El provider `local-import` permite cargar ficheros CSV o JSON con tus propios datos. Para utilizarlo:

1. Prepara un archivo CSV o JSON con una fila por jugador y columnas que incluyan como mínimo el identificador (`player_id`), nombre (`player_name`), minutos jugados (`minutes`) y las métricas que quieras usar en la comparación (goles, asistencias, tiros, etc.).
2. Accede a la pantalla “Datasets”, selecciona el archivo y espera a que se procese. Los campos se unificarán a los nombres utilizados internamente.
3. Si faltan columnas, la aplicación asignará `null` a las métricas ausentes y no romperá la interfaz.

## Tests y calidad

- **Linting y Type Check**: todos los paquetes utilizan ESLint y TypeScript para asegurar un código consistente y sin errores de tipo.
- **Tests unitarios**: `packages/core` incluye tests para la normalización (per 90, percentiles) y `packages/providers` contiene pruebas para asegurarse de que los datos se unifican correctamente.
- **Test de integración**: se proporciona un test de integración que carga el dataset de `data/sample` y genera perfiles de jugadores para verificar que la aplicación funciona con datos reales.
- **CI con GitHub Actions**: el flujo definido en `.github/workflows/ci.yml` ejecuta el linting, los tests y compila la aplicación de escritorio en cada commit o pull request.

## Licencia y atribución

Este proyecto está licenciado bajo la licencia MIT. Consulta el archivo `LICENSE` para más detalles.

### Atribución

Esta aplicación utiliza datos de la iniciativa **StatsBomb Open Data** para la fuente por defecto. Según los términos de uso de StatsBomb, esta fuente se debe mencionar al redistribuir o mostrar sus datos. Además, se incluyen artículos y recursos utilizados como referencia para la normalización y visualización de métricas:

- El uso del per 90 como método de ajuste se justifica porque proporciona contexto a las estadísticas de jugadores, ajustándolas por el tiempo jugado【168458243206671†L85-L171】.
- La visualización en radar charts y el recorte en los percentiles 5.º y 95.º ayudan a normalizar las escalas y agrupar métricas según su categoría【193742473510413†L115-L121】.

Si utilizas la aplicación con otras fuentes de datos, asegúrate de respetar las licencias de dichos datasets.