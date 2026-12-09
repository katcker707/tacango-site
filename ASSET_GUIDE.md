# Tacango — guía de recursos visuales reemplazables

> **Actualización 8 dic 2026 — el constructor usa ilustración cartoon animada (SVG)** en el estilo de referencia elegido por Andrea: contorno grueso, colores planos con una sombra, taco inclinado y relleno que desborda por la boca en dos filas que se angostan hacia las puntas. Decisión de Andrea: solo en el constructor «Armá el tuyo»; menú, Home y marca siguen con fotografía.
>
> - **Dibujo:** `src/illustration.js` (plato, taco bañado en chocolate de panqueque/waffle, 4 cremas, 5 frutas, 6 toppings, miniaturas y piezas de caída). Sin archivos de imagen: todo es SVG en código, nítido en cualquier pantalla.
> - **Animaciones de integración** (`src/scene.css`): la crema cae como gota y se esparce; las piezas aterrizan, se aplastan, se hunden y salpican crema; miel y maní se dibujan como chorro y gotean; en «Listo» el taco flota con brillos. Respetan `prefers-reduced-motion`.
> - **Emplatado dinámico:** `arrangement(selection)` en `src/illustration.js` decide dónde va cada pieza según la combinación completa: frutas en fila alternada sobre la curva del taco (4 piezas con 1–2 frutas, 6 con 3 o más), oreo en abanico detrás, granola y chocolate en los huecos, coco espolvoreado, miel/maní en hilo ondulado, chantilly en rosetas. Cada pieza cae exactamente a su lugar y, al sumar una fruta, las existentes se reacomodan (`.is-rearranged`).
> - `src/sprite-layout.json` queda para masa/crema y valores de respaldo.
> - Las piezas caen por detrás del borde delantero (`.ingredient-flight` z-index 40 < borde 45). Las fotos de `assets/builder/{id}.webp` se conservan como respaldo; los estados completos fotográficos están desactivados.
> - Las secciones de abajo describen el sistema fotográfico anterior y quedan como referencia.

Las rutas son relativas a `tacango-site/assets/`. No se requieren dependencias externas. Los `.webp` actuales en `builder/` se usan como preview y capa colocada; las rutas de caída y estados completos son recursos pendientes. El constructor usa un escenario de referencia de **800 × 500 unidades** y convierte posiciones a porcentajes para mantenerlas en pantallas distintas.

## Ingredientes del constructor

| Uso | Ruta exacta | Dimensión recomendada | Fondo/perspectiva |
|---|---|---:|---|
| Preview del selector | `builder/{id}.webp` | 240 × 240 px | Transparente, objeto centrado |
| Caída de ingrediente | `builder/drop/{id}-drop.webp` | 600 × 600 px; masa 1200 × 750 px | WebP con alpha, perspectiva 3/4 coherente con el Tacango |
| Ingrediente incorporado | `builder/placed/{id}-placed.webp` | 600 × 600 px; masa 1200 × 750 px | WebP con alpha, misma perspectiva y luz que la caída |
| Masa/base colocada actual | `builder/{id}.webp` | 1600 × 1000 px | Transparente; encuadre completo del escenario 4:2.5 |
| Plato y sombra | `builder/plato.webp`, `builder/sombra.webp` | 1600 × 1000 px | WebP con alpha; alineados al escenario 4:2.5 |

`{id}` corresponde al identificador de `src/catalog.js`: `panqueque`, `waffle`, `manjar`, `chantilly`, `yogur`, `chocolate-crema`, `frutilla`, `mango`, `guineo`, `achachairu`, `cupuazu`, `oreo`, `granola`, `coco`, `chocolate`, `mani` o `miel`.

El recurso de caída es independiente del colocado. Se configura en `ingredientVisual()` mediante `previewAsset`, `dropAsset`, `placedAsset`, `start`, `contact`, `final`, `scale`, `rotation`, `duration`, `pieces`, `stagger` y `zIndex`. Las posiciones `x/y` son porcentajes (0–100) del escenario. `placement` es `[x,y,width,height]`, también en porcentajes. La máquina de preparación usa `IDLE → PREPARING → FALLING → CONTACT → COMMIT → IDLE`. La escena confirmada permanece congelada durante `PREPARING/FALLING`; el precio y la composición se actualizan solo en `COMMIT`. `duration` es la duración total objetivo: masa 650 ms, crema/fruta 700 ms, toppings 900 ms. Las piezas pueden solaparse en caída, con retrasos configurados de 80–100 ms; el render calcula la duración individual para finalizar el conjunto en el objetivo. Movimiento reducido omite la caída y confirma inmediatamente.

### Reemplazo

1. Copia la imagen del selector a `assets/builder/{id}.webp`.
2. Copia el recurso animado a `assets/builder/drop/{id}-drop.webp`.
3. Copia la capa final a `assets/builder/placed/{id}-placed.webp`.
4. En `src/catalog.js`, cambia `previewAsset`, `dropAsset` y `placedAsset` al archivo elegido.
5. Ajusta `placement`, `start`, `contact`, `final`, `scale`, `rotation`, `duration`, `pieces`, `stagger` y `zIndex`; vuelve a ejecutar `npm run build`.

Mientras falte el recurso de caída, el constructor muestra una etiqueta temporal con el nombre del ingrediente. No se fabrica una ilustración de comida como sustituto.

## Estados completos opcionales

Ubicación: `assets/products/states/`. Recomendación: WebP con transparencia, **1600 × 1000 px**, vista 3/4, escala y encuadre idénticos para cada estado. Añade una entrada a `completeStates` en `src/catalog.js`; la clave ordena base, crema, frutas y toppings. Estados preparados para recibir archivos:

- `waffle-empty.webp` — `waffle/`
- `waffle-yogur.webp` — `waffle/yogur`
- `waffle-chantilly.webp` — `waffle/chantilly`
- `waffle-yogur-mango.webp` — `waffle/yogur/mango`
- `waffle-yogur-mango-granola.webp` — `waffle/yogur/mango/granola`
- `panqueque-empty.webp` — `panqueque/`
- `panqueque-chantilly.webp` — `panqueque/chantilly`
- `waffle-chantilly-frutilla.webp` — `waffle/chantilly/frutilla`
- `panqueque-chantilly-frutilla.webp` — `panqueque/chantilly/frutilla`
- `panqueque-chantilly-frutilla-oreo.webp` — `panqueque/chantilly/frutilla/oreo`

El siguiente estado exacto se precarga mientras el estado actual sigue visible y sustituye las capas solo al terminar la caída. Si no está disponible, se conserva la composición modular; no se muestran a la vez capas y una fotografía completa.

## Logo y tipografía

- El navbar y footer reutilizan el mismo componente Logo. Tamaño y colores provisionales están centralizados en `brandAssets` (`width: 180`, `height: 48`, azul cobalto y acento bermellón). No se inclina ni deforma la fuente mientras se consigue la rotulación manuscrita.
- Logo reemplazable: `assets/branding/logo/tacango.svg` (preferido) o PNG transparente con proporción aproximada 3.2:1. El navbar muestra el wordmark provisional mientras el logo no esté disponible.
- Títulos: `assets/fonts/titular.woff2`, configurado como `--display` en `src/style.css`. Es una aproximación provisional; no hay un archivo Cartame en `assets/fonts/` (la fuente local de títulos es Noto Sans Display Bold).
- Controles y lectura: Arial/Helvetica, configurados mediante `--body` en `src/style.css`.

Para usar un logo PNG, cambia `brandAssets.logo` en `src/catalog.js` a la ruta correspondiente. Para sustituir el lettering del logo, coloca la fuente en `assets/fonts/` y actualiza `brandAssets.displayFont`/`displayFontFamily`; para sustituir Cartame en titulares, actualiza `@font-face` y `--display` en `src/style.css`.

## Posición y tamaño actuales por ingrediente

`start` se configura como `{x:finalX,y:-14}`; para cada pieza `dropTargets` calcula el contacto desde su propia caja colocada para que animación y composición compartan coordenadas; `contact` y `final` usan el siguiente punto relativo al escenario. `start.y=-14` coloca el recurso temporal sobre el producto; el eje Y crece hacia abajo. El tamaño `scale` es el ancho de caída como porcentaje del ancho del escenario convertido por `scale / 8`. La caja colocada (`placement`) también es porcentual `[x,y,w,h]`; para múltiples piezas, `spacing` desplaza horizontalmente cada centro desde `final` y `dropTargets` calculado se comparte entre la animación y las capas colocadas. Así cada caída termina exactamente en el centro de su pieza persistente.

| ID | Centro de contacto x,y (%) | Caja colocada x,y,w,h (%) | separación entre piezas (%) | escala de caída (unidades escena) | duración total | piezas / retraso | orden de capa |
|---|---:|---:|---:|---:|---:|---:|
| panqueque | 50, 50 | 0, 0, 100, 100 | 0 | 800 | 650 ms | 1 / 0 ms | 2 |
| waffle | 50, 50 | 0, 0, 100, 100 | 0 | 800 | 650 ms | 1 / 0 ms | 2 |
| manjar | 50, 42 | 25, 23, 50, 38 | 0 | 400 | 700 ms | 1 / 0 ms | 4 |
| chantilly | 50, 41 | 25, 22, 50, 38 | 0 | 400 | 700 ms | 1 / 0 ms | 4 |
| yogur | 50, 42 | 25, 23, 50, 38 | 0 | 400 | 700 ms | 1 / 0 ms | 4 |
| chocolate-crema | 50, 42 | 25, 23, 50, 38 | 0 | 400 | 700 ms | 1 / 0 ms | 4 |
| frutilla | 40, 43 | 36.55, 34.7, 6.9, 16.6 | 4.8 | 55 | 700 ms | 3 / 100 ms | 12 |
| mango | 47, 39 | 43.55, 33.8, 6.9, 10.4 | 4.8 | 55 | 700 ms | 3 / 100 ms | 12 |
| guineo | 53, 37 | 49.25, 33.2, 7.5, 7.6 | 5 | 60 | 700 ms | 3 / 100 ms | 12 |
| achachairu | 59, 39 | 56.05, 35.1, 5.9, 7.8 | 4.2 | 47 | 700 ms | 3 / 100 ms | 12 |
| cupuazu | 65, 39 | 61.75, 35.7, 6.5, 6.6 | 4.5 | 52 | 700 ms | 3 / 100 ms | 12 |
| oreo | 48, 35 | 43.625, 26.5, 8.75, 17 | 5.7 | 70 | 900 ms | 3 / 100 ms | 24 |
| granola | 55, 37 | 53.125, 34.9, 3.75, 4.2 | 4.5 | 30 | 900 ms | 5 / 80 ms | 24 |
| coco | 50, 39 | 47.05, 36.2, 5.9, 5.6 | 5.5 | 47 | 900 ms | 6 / 80 ms | 24 |
| chocolate | 52, 41 | 49, 38.2, 6, 5.6 | 6 | 48 | 900 ms | 4 / 80 ms | 24 |
| mani | 50, 41 | 0, 0, 100, 100 | 0 | 280 | 900 ms | 1 / 0 ms | 24 |
| miel | 50, 41 | 0, 0, 100, 100 | 0 | 280 | 900 ms | 1 / 0 ms | 24 |

Para frutas y toppings con varias piezas, el punto configurado es el centro aproximado del conjunto y cada pieza se distribuye alrededor de ese punto. La posición inicial lateral del coco se reparte para producir la lluvia. Todas las duraciones y puntos pueden modificarse en `ingredientVisual()` sin cambiar la lógica del carrito.

## Información contextual y datos pendientes

`src/catalog.js` añade `description`, `ingredients`, `allergens`, `mayContain` e `informationVerified` tanto a cada ingrediente como a cada producto predefinido. Los registros están marcados como no verificados y por ello la ficha indica **Composición pendiente de confirmar** sin inferir ingredientes ni alérgenos. Completa esos campos solo con información confirmada; la interfaz muestra las listas y advertencias únicamente cuando `informationVerified` sea `true`.
