# Tacango Web — transferencia técnica

**Estado del informe:** 8 de diciembre de 2026.  
**Proyecto:** `tacango-site/`  
**Alcance:** documentación de transferencia basada en el código actual. Este informe no implica que las funcionalidades hayan sido comprobadas visualmente.

## Actualización 9 dic 2026 (ver TAC-017 en TODO.md)

El constructor ahora es un **mesón camba**: taco con foto real de masa (capas back/front en `assets/builder/masas/`) y relleno colocado sobre la curva de la boca (`src/shell-layout.json`, `src/mesa.js`). Los ingredientes vienen de tarritos y las salsas de botellas. Para cambiar un dibujo por foto: guardar el recorte PNG/WebP sin fondo en `assets/builder/recortes/` y poner su ruta en `src/cutouts.js`. Paleta Tajibo. Solo las masas de avena son Fit. Antojos con nombres en jerga cruceña.

## Resumen ejecutivo

Tacango es un concepto gastronómico cruceño de tacos dulces hechos con masas tipo panqueque o waffle y rellenos, frutas, cremas y toppings. El sitio es un prototipo de marca y compra: presenta Tacango, ofrece combinaciones Originals y Fit, permite construir un producto por etapas y simula un pedido en bolivianos. No procesa pagos ni manda pedidos a una cocina.

La implementación actual es una aplicación web estática en JavaScript y CSS, sin React, servidor de aplicación ni backend. Incluye Home, Menú, Armá el tuyo, panel de pedido, confirmación, catálogo central y persistencia del carrito. La escena del constructor funciona en 2.5D con capas WebP y una capa temporal para la caída. Las pruebas del repositorio cubren el flujo con JSDOM y animaciones simuladas; **no son una comprobación en un navegador real**.

El núcleo está implementado y las dos suites de pruebas pasaron en esta inspección. Sin embargo, los recursos que hacen convincente la experiencia aún son provisionales o no existen: faltan fotos de menú, imágenes independientes de caída/incorporación, estados completos, logo y video promocional definitivo. La información de composición y alérgenos está sin verificar. Además, los tests dependen de un módulo JSDOM alojado en una ruta absoluta de `/tmp`, lo que impide trasladarlos de forma reproducible a otra computadora. Los documentos de dirección, UX y animación existentes describen en varios puntos la V1 y contradicen al código V2; priorizar el código y este informe hasta reconciliarlos.

### Estado por área

- **Completo en código:** rutas SPA `/`, `/menu`, `/build`, `/checkout`; navegación compartida; filtrado de menú; carrito, cantidades, edición, eliminación y persistencia; confirmación simulada; fichas contextuales; fases de construcción; configuración central de ingredientes y precios.
- **Implementado y comprobado por pruebas automatizadas:** flujo constructor → carrito → checkout; selección y precios; escena antigua durante la animación; movimiento configurado y commit posterior; cancelar/reiniciar durante una animación; ficha informativa tras pulsación larga. Las animaciones se ensayan con WAAPI simulado, no con renderizado de navegador.
- **Parcial:** el constructor presenta marcadores amarillos con nombres cuando falta el recurso de caída. La escena por capas y el soporte de estados completos existen en código, pero no hay estados completos suministrados. El logo recurre al wordmark textual.
- **Pendiente de equipo:** fotografía definitiva de cada producto/ingrediente, estados del Tacango, logo/letras definitivos, fuente Cartame o equivalente autorizada, video, recetas, precios finales y datos confirmados de ingredientes/alérgenos.
- **No implementado:** pagos, pedidos reales/backend y renderizador de modelos GLB.

## Tecnologías realmente utilizadas

| Tecnología | Versión comprobable | Finalidad y archivos |
|---|---|---|
| HTML | HTML5 | Shell en `index.html`, con puntos de montaje `#header`, `#contenido`, `#footer` y avisos. |
| JavaScript | ESM en código fuente; bundle IIFE ES2020 | Aplicación, catálogo, escena y gráficos en `src/`. Navegación y estado en `src/app.js`; datos y cálculo en `src/catalog.js`; escena en `src/scene.js`. |
| CSS | CSS moderno | Diseño general en `src/style.css`, escena y vuelos en `src/scene.css`. |
| esbuild | `0.28.2` (manifest `package.json`, binario local comprobado) | Bundle de `src/app.js` y copia de recursos en `scripts/build.mjs`. Única dependencia de desarrollo declarada. |
| Node.js | En esta máquina: `v24.22.0`; npm `11.19.1` | Build y pruebas (`node:test`). Recomendación de transferencia: Node 20 LTS o posterior. |
| Python | En esta máquina: `3.13.18` | Servidor estático mediante `python3 -m http.server`, script `npm start`. Python 3 recomendado. |
| JSDOM | No declarado en `package.json`; harness actual en `/tmp/tacango-qa-engine/jsdom.cjs` | DOM de pruebas para `tests/*.test.mjs`. Dependencia no portable; ver P0 de `TODO.md`. |
| Browser APIs | Web Animations API, `matchMedia`, `localStorage`, History API, `crypto.randomUUID`, `<video>` | Animación, preferencias de movimiento, persistencia, SPA y media en `src/app.js`/`src/scene.js`. Se requiere navegador moderno. |

No se utilizan React, TypeScript, Tailwind, GSAP, Three.js, React Router, Zustand, Rapier ni un backend. No hay variables de entorno configuradas.

## Estructura del proyecto

```text
tacango-site/
├── assets/
│   ├── builder/                 # Capas WebP existentes para escena y selectores
│   ├── fonts/                   # WOFF2 y licencia Noto
│   └── media/                   # marca.svg, papel.png, portada.webm/webp, preparacion.webp
├── docs/
│   ├── contactos/               # Hojas de contacto e inventario ya creados
│   ├── AI_PROMPT_LOG.md
│   ├── ANIMATION_SPEC.md
│   ├── ART_DIRECTION.md
│   ├── ASSET_ANALYSIS.md
│   ├── ASSET_LICENSES.md
│   ├── DESIGN_SYSTEM.md
│   ├── IMPLEMENTATION_PLAN.md
│   ├── REFERENCES_ANALYSIS.md
│   ├── UX_FLOW.md
│   ├── HANDOVER.md              # Este documento
│   └── TODO.md
├── scripts/build.mjs
├── src/
│   ├── app.js                   # Shell, pantallas, navegación, interacción y carrito
│   ├── catalog.js               # Catálogo, visuales, productos, precios y utilidades
│   ├── graphics.js              # SVG de iconos y adornos
│   ├── scene.js                 # Composición 2.5D, precarga y animación de caída
│   ├── scene.css                # Capas y animaciones de escena
│   └── style.css                # Sistema visual y estilos de pantallas
├── tests/
│   ├── animation.test.mjs
│   └── flow.test.mjs
├── index.html                   # Entrada HTML
├── package.json
├── ASSET_GUIDE.md               # Guía de recursos del constructor
└── dist/                        # Salida regenerable; no es código fuente
```

Los insumos de referencia y videos originales están fuera del sitio, en las carpetas raíz `proceso/`, `scz/` y `tacangoweb/`. La web publicada localmente usa copias derivadas alojadas en `tacango-site/assets/`; no necesita cargar esas carpetas originales para funcionar.

### Puntos de entrada por función

- **Inicio, navbar, rutas, menú, constructor, carrito, checkout, fichas de información y eventos:** `src/app.js`.
- **Navbar único y logo compartido:** `nav()` y `logoMarkup()` en `src/app.js`; su contenido se inserta en `#header`.
- **Home:** `home()` en `src/app.js`.
- **Menú y tarjetas:** `routeView()`, `productCard()` y `products`.
- **Constructor:** `builderMarkup()`, `renderBuilder()`, `selectIngredient()` y los manejadores de acciones en `src/app.js`.
- **Datos, reglas y precios:** `src/catalog.js`.
- **Renderizador de escena y animaciones:** `src/scene.js`; estilos en `src/scene.css`.
- **CSS general y responsive:** `src/style.css`.
- **Build estático y copias de rutas:** `scripts/build.mjs`.
- **Pruebas:** `tests/animation.test.mjs`, `tests/flow.test.mjs`.

## Instalación y ejecución

### Requisitos

- Node.js 20 LTS o posterior y npm.
- Python 3 para `npm start`.
- Navegador moderno con JavaScript, WebP, WebM, History API y `localStorage`.
- No se necesita backend, cuenta, API key, archivo `.env` ni servicio externo.

### Pasos en una computadora nueva

1. Copiar el directorio completo `tacango-site/`, conservando `assets/`, `src/`, `scripts/`, `tests/`, `docs/`, `index.html` y `package.json`.
2. Abrir una terminal dentro de `tacango-site/`.
3. Instalar dependencia declarada: `npm install`.
4. Generar la salida estática: `npm run build`.
5. Iniciar el servidor local: `npm start`.
6. Abrir `http://127.0.0.1:5173/`. Las rutas preparadas son `/`, `/menu`, `/build` y `/checkout`.

No existe `package-lock.json`; no es posible instalar de forma reproducible con `npm ci` hasta que el equipo genere y transfiera un lockfile. La salida `dist/` se regenera y puede excluirse al transportar el proyecto. `node_modules/` también se excluye y se reinstala con npm. No excluir `assets/`.

### Build y pruebas

```sh
cd tacango-site
npm run build
npm test
```

`npm run build` ejecuta `scripts/build.mjs`: compila `src/app.js` como `dist/tacango.js`, copia `index.html`, CSS y `assets/`, y genera índices para `dist/menu/`, `dist/build/` y `dist/checkout/`. `npm start` sirve **dist**, no los archivos de origen. Volver a compilar después de modificar código.

En esta inspección `npm test` pasó: dos archivos de prueba, incluyendo los casos de animación en `animation.test.mjs`. Ese test lee el bundle existente `dist/tacango.js`, no importa directamente el código fuente. El harness JSDOM se resuelve desde una ruta absoluta de `/tmp`; por eso el resultado no se traslada a otra máquina. Se dejó intacto `dist/` durante el informe, así que no se rehízo la compilación para evaluar sincronía actual de la salida. Ejecutar build en el próximo entorno antes de tomar las pruebas como verificación de los últimos cambios.

**Error ambiental conocido:** en una sesión previa, Python no pudo enlazar el servidor por `PermissionError: [Errno 1] Operation not permitted`. Eso es una restricción del entorno de ejecución, no una ruta o error de build. Si se reproduce, probar en un terminal local autorizado o seleccionar un puerto permitido. Si el puerto 5173 está ocupado, detener ese proceso o ajustar temporalmente `scripts.start`/usar Python con otro puerto.

## Funcionamiento de la aplicación

### Navegación y estado

No hay una librería de router. `routeView()` interpreta `location.pathname`; el manejador de `click` intercepta enlaces locales, llama a `history.pushState()` y vuelve a renderizar sin recarga. `popstate` responde a atrás/adelante. `scripts/build.mjs` copia un `index.html` en cada subdirectorio para que las rutas directas resuelvan en el servidor Python.

El navbar se genera una sola vez por render en `nav()`: Inicio, Menú, Armá el tuyo y Pedido. El constructor oculta el footer. El carrito es un overlay independiente de las rutas principales. El estado de selección, etapa y línea existe en variables de módulo de `app.js`; persiste al navegar dentro de la misma carga SPA, pero no sobrevive una recarga. Solo el carrito persiste en `localStorage` bajo `tacango-cart`. El último checkout se guarda como `tacango-last-order`.

### Home

`home()` renderiza un `<video autoplay muted loop playsinline>` con poster. La configuración vive en `promo`, en `src/catalog.js`; el markup referencia actualmente `/assets/media/portada.webm` y `/assets/media/portada.webp`. Sustituir los archivos manteniendo esas rutas o modificar `promo` y el markup de `home()` coordinadamente. No hay control de sonido visible implementado.

El Home muestra dos bloques que enlazan a `/menu?line=originals` y `/menu?line=fit`, además de un relato corto con `preparacion.webp`. No reproduce tarjetas de todos los productos. La composición está en `home()` y el estilo en las reglas `.hero`, `.home-lines`, `.line-grid` y `.home-story` de `src/style.css`.

### Menú

`products` en `src/catalog.js` define tres productos iniciales: dos Originals y uno Fit. Cada producto lleva `id`, `name`, `line`, `art`, `photo`, una selección de ingrediente y campos informativos. El precio se calcula con `unitPrice(product.selection)`, es decir, por la suma de ingredientes; no hay precio de producto independiente. Son importes de demostración en Bs.

`routeView()` lee el query param `line`; los filtros Todos, Originals y Fit son enlaces SPA funcionales. `productCard()` muestra foto, nombre, ingredientes, categoría, precio calculado, botón agregar y personalizar. `photo` espera `/assets/media/frutilla.webp`, `/assets/media/galleta.webp` y `/assets/media/mango-fit.webp`; actualmente estos tres archivos **no existen**. `onerror` oculta el `<img>` y revela un marcador con ruta esperada.

Agregar usa `addSelection()`. Personalizar copia la selección predefinida a estado del constructor y navega a `/build`. Los productos de Fit no tienen información nutricional verificada.

### Constructor y modelo de datos

`src/catalog.js` centraliza ingredientes en `ingredients`; grupos `base`, `cream`, `fruits` y `toppings`; compatibilidad por línea; precio por pieza; disponibilidad y configuración gráfica. `empty()` crea una selección. `copy()` clona arrays. `choices()`, `unitPrice()`, `describe()`, `validSelection()` y `lineTitle()` mantienen cálculos y validación.

La secuencia de etapas es `base → cream → fruits → toppings → result`. `renderBuilder()` filtra las opciones según la etapa y línea, actualiza resumen y precio, y ofrece controles para avanzar, retroceder, saltar por progreso y retirar ingredientes. Panqueque/waffle y las cremas son selecciones únicas; frutas y toppings son arrays que aceptan múltiples ids. Al cambiar una crema o masa, la selección anterior de ese grupo se reemplaza.

Al seleccionar un ingrediente nuevo, `selectIngredient()` crea una copia pendiente y bloquea los controles para evitar selecciones simultáneas. `selection` y `renderedSelection` son el estado lógico comprometido y el estado actualmente dibujado. Mientras cae, `pendingSelection` conserva el siguiente estado y `movingIngredient` identifica el ingrediente temporal. El precio se deriva del estado comprometido. El reinicio confirmado establece selección y escena vacías, etapa inicial y línea Originals; conserva carrito. Quitar un ingrediente actualiza lógica/escena inmediatamente, sin animación de salida.

### Flujo de datos

```text
Catálogo (catalog.js)
  ├─ precios, grupos, compatibilidad, recursos
  └─ selección actual ── unitPrice/describe ── UI y resumen
             │
             ├─ selectIngredient → selección pendiente
             │                    → animateIngredient (escena anterior fija)
             │                    → COMMIT → escena/precio actualizados
             │
             └─ agregar → carrito en memoria → localStorage
                                      │
                                      └─ checkout → last-order → /checkout
```

### Animaciones: implementación comprobada y limitaciones

`animateIngredient()` en `src/scene.js` monta temporalmente `.ingredient-flight` sobre `.tacango-stage`. El origen, contacto y blanco están expresados como porcentajes del escenario de referencia 800 × 500; la trayectoria y sus piezas comparten coordenadas relativas. Cada pieza anima `left`, `top`, `transform` y opacidad mediante WAAPI; existe una alternativa con transiciones y `requestAnimationFrame`. El `onPhase` de `app.js` cambia a FALLING; al completarse `animation.finished` se retira el overlay y `selectIngredient()` asigna CONTACT, COMMIT y luego IDLE. Las capas y precio visibles se reconcilian en el commit, no al iniciar el clic.

Las masas duran 650 ms, cremas/frutas 700 ms y toppings 900 ms. Cuando hay varias piezas, stagger y duración individual se calculan para que el conjunto termine alrededor de la duración indicada. `prefers-reduced-motion` provoca commit sin caída visible. El abort elimina overlay y aumenta un token de versión para impedir que una promesa antigua confirme un estado tras reinicio o navegación.

`updateScene()` busca una clave exacta en `completeStates`; la imagen debe estar precargada antes del commit. Si no se carga, usa capas. El conjunto de capas utiliza plato, sombra, base, crema, frutas, toppings y borde. Se colocan desde `visual.placement`; para varias piezas, las coordenadas de `dropTargets` se reutilizan para que la caída termine en la posición persistente.

**Limitación real importante:** existen rutas configuradas `dropAsset`, `placedAsset` y `completeStates`, pero no existen los directorios `assets/builder/drop/`, `assets/builder/placed/` ni `assets/products/states/`. El selector usa imágenes locales bajo `assets/builder/{id}.webp`. La caída intenta cargar una imagen independiente; al fallar, muestra un marcador textual amarillo, así que el movimiento es demostrable pero todavía no muestra una fruta/foto real. La capa colocada usa `fallbackPlacedAsset` hacia el WebP actual. Las imágenes completas no pueden mostrarse hasta que se proporcionen. No afirmar que el producto ya se ve fotorealista.

Las pruebas de `animation.test.mjs` simulan WAAPI e Image: comprueban que la escena y el precio no cambian antes de terminar, que las posiciones y retardos son coherentes, que el recurso temporal se retira y que un reset aborta. Esto verifica el contrato lógico del test, no los fotogramas renderizados, oclusión, percepción de contacto ni comportamiento real en dispositivos. No se obtuvo verificación visual en navegador en esta transferencia.

### Carrito y pedido

El carrito en memoria se inicializa desde `localStorage` mediante `readCart()`, que descarta filas inválidas y clona selecciones. `addSelection()` valida la selección y agrupa filas idénticas; usa `crypto.randomUUID()` para nuevos ids. El panel lateral se genera en `renderCart()` y permite cambiar cantidad (límite 1–99), eliminar y editar. `cartTotal()` calcula suma de precio de configuración × cantidad. `save()` escribe `tacango-cart` y actualiza badge.

`checkout()` copia el pedido y total en `tacango-last-order`, vacía el carrito, cierra el panel y navega a `/checkout`. La pantalla presenta el detalle y avisa que no fue enviado a una cocina. No hay pago ni envío real. La edición del renglón del carrito lo quita de la bolsa y abre el constructor con esa selección; hay que volver a agregarla.

## Recursos y reemplazo

Las rutas de abajo son relativas a `tacango-site/`. `ASSET_GUIDE.md` documenta el escenario y cada `placement`, escala, contacto, retardo y capa configurados. El código de configuración vive en `ingredientVisual()` de `src/catalog.js`.

| Recurso | Ruta actual | Formato recomendado | Dimensiones o proporción | Estado | Instrucciones de sustitución |
|---|---|---|---|---|---|
| Logo navbar/footer | Código espera `assets/branding/logo/tacango.svg`; existente `assets/media/marca.svg` | SVG preferido o PNG alpha | Proporción aprox. 3.2:1; config inicial 180×48 | Esperado no existe; wordmark fallback | Proporcionar el archivo aprobado; apuntar `brandAssets.logo` a su URL. Se usa `logoMarkup()` para ambos lugares. |
| Fuente de titulares/logo | `assets/fonts/titular.woff2`, `editorial.woff2` | WOFF2 con licencia y aviso | Fuente variable o peso bold conforme al archivo | Provisional Noto Sans Display Bold; no es Cartame | Sustituir archivo/licencia; actualizar `@font-face`, `--display` o `brandAssets.displayFont`/`displayFontFamily`. No cambiar la sans de controles. |
| Video del Home | `assets/media/portada.webm` | WebM VP9/AV1; opcional MP4 H.264 de respaldo | 16:9 o plano hero adaptable | Existe placeholder; falta versión final | Reemplazar manteniendo ruta o cambiar `<source>`/`promo`. Conservar póster y no añadir audio autoplay. |
| Poster del video | `assets/media/portada.webp` | WebP | 16:9, 1600 px de ancho sugerido | Placeholder existente | Sustituir con fotograma autorizado; se usa como `poster` del video. |
| Foto del relato Home | `assets/media/preparacion.webp` | WebP/JPEG | Horizontal 4:3 o 16:9 | Existe recurso de trabajo | Reemplazar en `home()` y comprobar recorte `object-fit:cover`. |
| Producto Frutilla | `assets/media/frutilla.webp` | WebP/JPEG, recorte limpio | 4:3 aprox., producto centrado | Falta; muestra placeholder con path | Entregar foto autorizada y mantener/changear `products[].photo`. |
| Producto Galleta | `assets/media/galleta.webp` | WebP/JPEG | 4:3, mismo encuadre/luz de menú | Falta | Igual que producto Frutilla. |
| Producto Fit | `assets/media/mango-fit.webp` | WebP/JPEG | 4:3 | Falta | Foto real de la combinación; actualizar `photo` del producto en catálogo. |
| Preview de cada ingrediente | `assets/builder/{id}.webp` | WebP con alpha | 240×240 sugerido, objeto aislado | Existen 17 imágenes WebP; la calidad/representación debe validar el equipo | Reemplazar archivo conservando id, o actualizar `previewAsset` y el `image` en `src/catalog.js`. |
| Recurso de caída | `assets/builder/drop/{id}-drop.webp` | WebP/PNG alpha | 600×600; bases 1200×750, perspectiva común | No existe; se muestra marcador con nombre | Crear directorio y aportar una imagen por id; revisar trayectoria con `visual.start`, `dropTargets`, scale y rotation. |
| Ingrediente incorporado | `assets/builder/placed/{id}-placed.webp` | WebP/PNG alpha | Ingredientes 600×600 sugerido; bases 1200×750 | No existe; cae al fallback `/assets/builder/{id}.webp` | Colocar la capa con perspectiva/luz consistente y mantener la caja `placement`; actualizar `placedAsset`. |
| Plato/sombra/masa y bordes | `assets/builder/plato.webp`, `sombra.webp`, `{panqueque,waffle}.webp`, `*-borde.webp` | WebP con alpha | Lienzo de escena 800:500 (ej. 1600×1000) | Archivos existen | Reemplazar manteniendo exactamente encuadre, punto de apoyo y escala entre base, plato y bordes. |
| Taco completo por estado | `assets/products/states/{clave}.webp` | WebP con alpha | Lienzo consistente 1600×1000 recomendado | Directorio/archivos no existen; nombres se registran en `completeStates` | Proporcionar solo combinaciones disponibles y agregar ruta en `src/catalog.js`; conservar encuadre/iluminación común. |
| Textura/papel y marca de pestaña | `assets/media/papel.png`, `assets/media/marca.svg` | PNG/SVG | Según composición | Existen; `marca.svg` es favicon, no logo actual | No confundir favicon con el wordmark cargado por `brandAssets.logo`. |
| Modelo 3D futuro | No hay ruta/renderizador implementado | GLB/glTF | Por definir; optimizar texturas/polígonos para móvil | No implementado | Requerirá importar loader (p. ej. Three.js), escena/cámara, carga diferida, controles accesibles, fallback 2.5D y actualización de render al recibir selección. No basta con añadir `.glb` al catálogo. |

`previewAsset` se usa en miniatura del selector; `dropAsset`, en el overlay temporal; `placedAsset`, en la capa persistente (con `fallbackPlacedAsset`). `completeStates` es otra estrategia: una imagen única sustituye la pila de capas solo cuando existe una combinación exacta y se precarga. Si no hay estado completo cargable, el renderizador conserva las capas; no muestra ambas estrategias simultáneamente.

En `visual`: `start`, `contact` y `final` son coordenadas porcentuales; `dropTargets` define el destino de cada pieza; `placement` es `[x,y,w,h]` en porcentaje; `scale` se expresa en unidades de referencia y se convierte dividiendo por 8 para el ancho porcentual; `rotation` son grados; `duration` milisegundos; `pieces`, `stagger`, `zIndex` controlan cantidad, secuencia y profundidad. Ajustar capas junto a sus puntos destino: una foto con margen transparente altera el contacto visual aunque las coordenadas coincidan. Tabla completa y valores por id en `ASSET_GUIDE.md`.

## Dirección artística aprobada y evidencias

Mantener tres pantallas principales en este orden: Inicio, Menú, Armá el tuyo; pedido accesible desde una única navbar. Checkout es ruta de confirmación, no opción principal. Mantener la V2: gráfica popular cruceña contemporánea, letras vernáculas/cartel pintado, collage editorial y fotografía real; no regresar a beige/verde oscuro, serif cursiva dominante, formulario lateral, escenario pequeño ni catálogo repetido en Home.

La paleta realmente declarada en `src/style.css`:

| Nombre | HEX |
|---|---|
| Azul cobalto | `#1746CE` |
| Amarillo intenso | `#FFD60A` |
| Rojo bermellón | `#EE432F` |
| Rosa tajibo | `#F478AB` |
| Blanco papel | `#FAF8EF` |
| Negro tinta | `#191919` |

La display actual es el WOFF2 Noto Sans Display Bold de `titular.woff2`; controles usan Arial/Helvetica. Cartame no aparece en `assets/fonts/`. Logo es un wordmark construido en HTML si falla el recurso configurado; no es lettering manuscrito aprobado.

Evidencia local disponible en la carpeta raíz `tacangoweb/`: `TACANGO.pdf`, `TACANGO - DIAPOSITIVAS_compressed.pdf`, `Julienne Web 0.png`, captura Kairyu, captura Tacos Street, captura Let’s Make a Pizza, `kairyu-hero.mp4`, dos MP4 de inspiración, imágenes JPG/JPEG y `paginas_inspo` (cinco URLs: Tacos Aquí Bali, 3D Menu, 3Dish, Taco Builder y Polycam). La auditoría guardada está en `docs/ASSET_ANALYSIS.md`; la investigación declarada está en `docs/REFERENCES_ANALYSIS.md`. Recuperar de esos documentos los detalles antes de investigar de nuevo. La existencia de una referencia no acredita licencia de reutilización.

Correspondencias de diseño que orientan el código: TACANGO.pdf/diapositivas → branding popular, recortes y bloques saturados; Kairyu → escenario central y contexto de marca aplicado a Santa Cruz; Julienne → catálogo ordenado con alimento protagonista; referencia de panes → opción individual/contorno/precio; Cabbages.world → recorte editorial de ingredientes; Let’s Make a Pizza → paso claro y feedback inmediato; Tacos Street → selección y límite/estado. Los archivos disponibles de screenshot/MP4 e informes locales son fuentes de evidencia; no afirmar que los sitios o sus interacciones se volvieron a abrir en navegador durante esta transferencia. No se encontró un archivo local explícitamente nombrado Cabbages; consultar la documentación de referencias existente para saber si hubo análisis indirecto.

**Desfase documental confirmado:** `docs/ART_DIRECTION.md` y `docs/DESIGN_SYSTEM.md` describen la paleta V1 verde/papel cálido, tipos Ubuntu/serif y constructor en dos columnas; `docs/UX_FLOW.md` habla de anclas y catálogo en el recorrido vertical; `docs/ANIMATION_SPEC.md` describe entradas de capas, no la separación actual de overlay/commit. El código actual usa paleta azul/amarillo/rojo/rosa/papel, rutas SPA y constructor de escena fija. `ASSET_GUIDE.md` es más cercano a la V2. No usar sin reconciliar esas afirmaciones antiguas.

## Matriz del estado real

Las pruebas se ejecutaron durante esta inspección. No se compiló nuevamente porque `npm run build` sobrescribe `dist/` y el alcance de la transferencia permite crear/modificar únicamente los dos documentos de entrega. La prueba lee el `dist` existente; corresponde hacer build en la siguiente sesión antes de confiar en su sincronía con todo el código fuente.

| Funcionalidad | Estado | Evidencia en código / prueba | Problema pendiente | Archivo relacionado |
|---|---|---|---|---|
| Rutas y navegación SPA | COMPLETADO Y VERIFICADO (DOM) | `routeView`, `history.pushState`, `popstate`; flow test visita menu/build/checkout | No verificación visual; entradas desconocidas caen a Home | `src/app.js`, `scripts/build.mjs` |
| Navbar única y carrito desde rutas | IMPLEMENTADO SIN VERIFICAR visualmente | `nav()` inserta enlaces y badge en `#header` | Accesibilidad responsive debe revisarse en browser | `src/app.js`, `src/style.css` |
| Home/video | PARCIALMENTE IMPLEMENTADO | `<video muted loop autoplay>` y poster local | Video existe pero es provisional; no control de sonido; no medir autoplay en móviles | `src/app.js`, `src/catalog.js`, `assets/media/` |
| Bloques Originals/Fit | COMPLETADO Y VERIFICADO (DOM) | `home()` enlaza filtros `line` | Confirmar contenido/fotos finales con equipo | `src/app.js` |
| Filtros/menú | COMPLETADO Y VERIFICADO (DOM) | `routeView()` filtra products; flow test prueba ficha de producto | Tres fotos apuntan a archivos ausentes | `src/app.js`, `src/catalog.js`, `assets/media/` |
| Productos rápidos/personalizar | COMPLETADO Y VERIFICADO (DOM) | `add-product`, `customize-product`, datos en products | Los precios son la suma de componentes y todavía provisionales | `src/app.js`, `src/catalog.js` |
| Etapas/selección/acumulación | COMPLETADO Y VERIFICADO (DOM) | `selection`, `renderedSelection`, `pendingSelection`; flow test arma producto | Quitar masa no limpia ingredientes dependientes; progresión manual puede saltar etapas | `src/app.js`, `src/catalog.js` |
| Animación y commit | IMPLEMENTADO Y VERIFICADO CON WAAPI SIMULADA | `animateIngredient`; tests comprueban escena/precio antes/después, destinos, piezas y abort | No prueba fotogramas reales ni coincidencia óptica; faltan drop assets | `src/scene.js`, `src/scene.css`, `tests/animation.test.mjs` |
| Movimiento reducido | IMPLEMENTADO SIN VERIFICAR EN NAVEGADOR | `matchMedia`; omite vuelo si reduce motion | Los full-state no se precargan bajo reduceMotion, por lo que se conserva capa modular | `src/app.js`, `src/scene.js` |
| Imágenes completas | PARCIALMENTE IMPLEMENTADO | `completeStates`, precarga y condición de estado exacto | Ninguna imagen existe en disco; el fallback usa capas | `src/catalog.js`, `src/scene.js` |
| Fichas de composición/alérgenos | IMPLEMENTADO Y VERIFICADO EN DOM | campos en ingredientes y productos; tests de pendiente; click, hover timer y touch hold | Todo está correctamente marcado sin verificar; prueba limitada de gesto real y foco del diálogo | `src/catalog.js`, `src/app.js` |
| Logo | PARCIALMENTE IMPLEMENTADO | `logoMarkup()` compartido, configuración `brandAssets` | Ruta SVG no existe; fallback no equivale a lettering manuscrito/Cartame | `src/app.js`, `src/catalog.js`, `src/style.css` |
| Carrito, cantidades, editar, eliminar, storage | COMPLETADO Y VERIFICADO (DOM) | `readCart`, `save`, `renderCart`; flow test valida Bs 17→34 | Storage privado al navegador; edición quita el item y obliga a volver a agregar | `src/app.js`, `src/catalog.js`, `tests/flow.test.mjs` |
| Checkout simulado | COMPLETADO Y VERIFICADO (DOM) | guarda last-order, limpia carrito, mensaje explícito no se envía a cocina | No es pedido real; ruta depende del bundle estático | `src/app.js` |
| Responsive | IMPLEMENTADO SIN VERIFICAR visualmente | Media queries hasta 600/700px en CSS | No hay prueba viewport 1440×900/móvil ni navegador disponible | `src/style.css`, `src/scene.css` |
| Reinicio con confirmación | COMPLETADO Y VERIFICADO por prueba | modal; abort, reset de estado; test asegura carrito preservado | Falta probar teclado/lector y gestos reales | `src/app.js`, `tests/animation.test.mjs` |
| Build estático | IMPLEMENTADO; compilación no repetida en este informe | `scripts/build.mjs`, esbuild 0.28.2, dist existente | Ejecutar build en máquina del siguiente dev; revisar sus errores | `package.json`, `scripts/build.mjs` |
| Pruebas reproducibles | PARCIALMENTE IMPLEMENTADO | `npm test` pasa 2 suites hoy | JSDOM en `/tmp/...`, sin paquete declarado; `dist` debe estar construido primero | `package.json`, `tests/*.test.mjs` |
| GLB/3D | NO IMPLEMENTADO | No loader, renderer ni modelos/configuración GLB | Solo 2.5D; requiere proyecto separado de integración cuando existan recursos | `src/scene.js` |

## Referencias/documentación existentes

- `docs/ASSET_ANALYSIS.md`: análisis audiovisual y hojas de contacto de proceso y Santa Cruz; no hace falta repetir la auditoría extensa.
- `docs/REFERENCES_ANALYSIS.md`: referencias de sitios, licencias y viabilidad 3D; algunas afirmaciones sobre herramientas/planes son temporales.
- `docs/ART_DIRECTION.md`, `DESIGN_SYSTEM.md`, `UX_FLOW.md`, `ANIMATION_SPEC.md`: conservar como historial, pero contienen descripciones V1 obsoletas según contraste con el código.
- `docs/ASSET_LICENSES.md`: registro de procedencia; validar correspondencia porque algunos nombres y activos declarados no coinciden con los paths/catálogo presentes.
- `docs/AI_PROMPT_LOG.md`: registro de asistencia ya iniciado.
- `ASSET_GUIDE.md`: rutas/valores de configuración para recursos reemplazables, contrastar con filesystem antes de colocar archivos.

Las correcciones de limpieza solicitadas sí están reflejadas en el markup actual: no aparece el sticker ÑAM, las coordenadas geográficas ni el texto académico en Home/constructor; el footer es compacto y el reinicio usa icono y confirmación. Checkout conserva el aviso de simulación. Deben preservarse al integrar recursos.

## Orden recomendado para finalizar

1. **TAC-001 y TAC-003:** hacer pruebas/build instalables y reproducibles antes de depurar más. Se pueden resolver en una misma tarea pequeña.
2. **TAC-002:** con tests corriendo sobre bundle fresco, verificar la animación en browser y decidir reglas al quitar masa/saltar etapas. No hace falta esperar fotos para probar el flujo.
3. **TAC-005 y solicitud de recursos:** pedir en paralelo al equipo recetas, reglas, precios y materiales aprobados mientras se resuelve el código.
4. **TAC-004 y TAC-006/007:** integrar fotos/estados, logo y video cuando lleguen. Calibrar sobre el plato actual y conservar la distribución aprobada.
5. **TAC-009 a TAC-011:** responsive, accesibilidad, menú y rendimiento con assets que se usarán realmente.
6. **TAC-008:** reconciliar documentación V1/V2. Puede avanzar en paralelo con assets y QA.
7. **TAC-012 / TAC-013:** futuro opcional; no bloquea completar el prototipo local.

No comenzar por un renderer 3D ni por efectos decorativos: primero hace falta un constructor portable, probado visualmente, con assets autorizados y reglas del pedido confirmadas.

## Transferencia a repositorio privado

`.gitignore` excluye `node_modules/`, `dist/`, cobertura/reportes, cachés, archivos temporales, secretos/entornos locales y basura del sistema. No excluye `assets/`, fuentes, pruebas ni documentación. `dist/` se recrea con `npm run build`; `node_modules/` con `npm install`.

En `tacango-site/` no se encontró ningún archivo superior a 50 MiB; por tanto, tampoco hay archivos que superen el límite de bloqueo de 100 MiB de GitHub. El contenido a transferir pesa aproximadamente 3.2 MiB excluyendo `node_modules/` y `dist/`; ambos son regenerables y se excluyen del repositorio. GitHub advierte sobre archivos mayores de 50 MiB y bloquea archivos mayores de 100 MiB; consultar la [guía oficial de archivos grandes](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github?platform=linux).

Las carpetas fuente junto al proyecto no forman parte de `tacango-site/` ni son dependencias de ejecución. Si el nuevo integrante requiere los originales de cocina para futuros recortes/análisis, transferir por Google Drive el directorio `proceso/` completo (aprox. 924 MB). Contiene estos dos archivos de más de 50 MiB, pero menores a 100 MiB:

- `proceso/IMG_5987.MOV` — 59,230,691 bytes (aprox. 56.5 MiB).
- `proceso/IMG_5996.MOV` — 58,525,656 bytes (aprox. 55.8 MiB).

No son necesarios para compilar/ejecutar porque el sitio ya usa recursos bajo `assets/`. El resto del material original está en `scz/` (aprox. 27 MB) y `tacangoweb/` (aprox. 59 MB); se puede compartir como paquete de contexto por Drive si el nuevo desarrollador necesita abrir los originales. Ningún archivo de esas carpetas supera 50 MiB individualmente en el inventario realizado. Para mantener un repositorio liviano, no copiar esos directorios dentro de `tacango-site/`.

### Rutas locales

La búsqueda de rutas `/home/kat/` en el código y recursos requeridos no encontró dependencias de la computadora. Las rutas web `/assets/...` son URLs desde la raíz del sitio y son intencionales para los paths servidos; no son rutas de disco. Sí hay una dependencia de pruebas local: `tests/animation.test.mjs` y `tests/flow.test.mjs` importan JSDOM desde `/tmp/tacango-qa-engine/jsdom.cjs`. Esa ruta no existe en otro equipo por defecto y debe resolverse con TAC-001 antes de considerar reproducibles las pruebas.

Las instrucciones para instalar y ejecutar están en **Instalación y ejecución**: `npm install`, `npm run build`, `npm start`, abrir `http://127.0.0.1:5173/`; pruebas con `npm test` después del build, con la limitación de JSDOM documentada.


## Actualización 8 de diciembre de 2026 — rama `dev/constructor-andrea`

- **Pruebas portables:** `npm ci && npm test` funciona en una computadora limpia (jsdom declarado, lockfile, `pretest` compila). Ya no hay rutas `/tmp`.
- **Build/servidor multiplataforma:** esbuild vía API; `npm start` = `node scripts/serve.mjs` (sirve `dist/`, fallback SPA). Python ya no es necesario.
- **Constructor verificado en Chrome real** (escritorio y móvil táctil). Se corrigieron: crema mal ubicada tras el commit, etiqueta de respaldo siempre visible, desborde horizontal en móvil.
- **Respaldo de caída:** mientras no existan `assets/builder/drop/`, la caída usa la imagen colocada o la miniatura `assets/builder/{id}.webp`, así se ve comida real cayendo. Marcado con `data-placeholder`.
- **Reglas de estado** (decisión técnica provisional, confirmar con el equipo): quitar masa = reiniciar Tacango; quitar crema = volver a etapa Crema; progreso bloqueado hasta tener masa y crema.
- Pruebas nuevas: `tests/rules.test.mjs`.
- **Constructor con ilustración SVG animada** (decisión de Andrea, solo en el constructor; reemplaza un intento en pixel art): `src/illustration.js` + animaciones en `src/scene.css`; posiciones en `src/sprite-layout.json`; «Listo» = `#scene-mount[data-done="true"]` (taco flota con brillos). Ver `ASSET_GUIDE.md`.
