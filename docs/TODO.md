# Tacango Web — lista de trabajo pendiente

Checklist del siguiente desarrollador. Las prioridades reflejan dependencias del prototipo y recursos hoy inexistentes. No se repite como pendiente aquello que ya está en código y cubierto por pruebas, salvo la verificación que aún no se puede asegurar.

## P0 — Completar y hacer reproducible el prototipo

### [x] TAC-001 — Hacer reproducibles las pruebas fuera de esta máquina

> **Hecho (8 dic 2026, rama `dev/constructor-andrea`):** `jsdom` declarado como devDependency, imports normales en los tests, `package-lock.json` generado, `pretest` compila antes de probar y `node --test` descubre los archivos sin globs (funciona en Windows). Verificado con `rm -rf node_modules dist && npm ci && npm test` → 8/8. `npm start` ahora usa `scripts/serve.mjs` (Node, sin Python).

- **Problema:** `tests/*.test.mjs` resuelve JSDOM mediante `createRequire('/tmp/tacango-qa-engine/jsdom.cjs')`, que solo existe en el entorno actual; `package.json` no declara JSDOM ni hay lockfile. El `npm test` observado pasó, pero no se puede transferir así.
- **Archivos:** `package.json`, `tests/animation.test.mjs`, `tests/flow.test.mjs`; nuevo `package-lock.json`.
- **Dependencias:** ninguna externa al proyecto.
- **Sugerencia:** declarar una versión de jsdom como devDependency, sustituir `createRequire` absoluto por import normal y crear lockfile. Confirmar que el runner prepara `dist/` antes de que los test lean bundle, o hacer pruebas sobre módulos/build temporal.
- **Aceptación:** en un checkout limpio `npm ci`, `npm run build` y `npm test` funcionan sin archivos de `/tmp`.
- **Dificultad:** baja.
- **Recursos:** no requiere recursos del equipo.

### [~] TAC-002 — Verificar animación en navegador y cerrar casos de borde de estado

> **Avance (8 dic 2026):** verificado en Chrome real a 1440×900 y 390×844 (táctil): masa → crema → frutas → toppings cae, desaparece el vuelo, commit único, precio = composición, doble clic no duplica. Bugs corregidos:
> - La crema se dibujaba como 34×26 px en la esquina tras el commit (placement en % tratado como px). Test de regresión agregado.
> - La etiqueta amarilla de respaldo se veía siempre (`display:grid` anulaba `hidden`).
> - Respaldo de caída: drop → placed → miniatura actual → etiqueta; las piezas provisionales llevan `data-placeholder="true"`.
> - En móvil la grilla del constructor medía 945 px por la fila de opciones y, al tocar opciones de la derecha, se perdían etapas, precio y "Siguiente". Fix: `grid-template-columns:minmax(0,1fr)`.
> - Reglas decididas (revisables por el equipo): quitar la masa vacía el Tacango; quitar la crema después de su etapa vuelve a "Crema"; la barra de progreso no deja saltar masa/crema (puntos bloqueados con `aria-disabled`).
>
> **Pendiente:** probar navegar/back-forward durante la caída en navegador, tablet, y Safari iOS.
> - La ficha informativa por hover se abría encima de la fila de opciones y bloqueaba los clics: ahora se ubica sobre la tarjeta y, si se abre por hover, no intercepta clics (`.is-peek`).

- **Problema:** las pruebas de animación simulan WAAPI. No prueban fotogramas visibles, alpha, punto óptico de contacto ni dispositivos. Al quitar la masa, los ingredientes de crema/fruta/topping permanecen seleccionados y contribuyen al precio, aunque el escenario se vea vacío. Los botones de progreso permiten saltar a etapas sin cumplir el paso previo.
- **Archivos:** `src/app.js`, `src/scene.js`, `src/scene.css`, `src/catalog.js`, `tests/animation.test.mjs`, `tests/flow.test.mjs`.
- **Dependencias:** TAC-001 facilita runner reproducible; las fotos definitivas mejoran la comprobación, pero se pueden probar los placeholders primero.
- **Sugerencia:** ejecutar build y probar `/build` a 1440×900 y móvil; grabar/ver el recurso desde arriba hasta su contacto; comprobar rápido varios ids, doble toque, eliminar masa, reiniciar/navegar durante caída, back/forward. Decidir si quitar masa debe limpiar las selecciones dependientes o bloquearse; decidir reglas de progreso. Mantener selección y precio coherentes.
- **Aceptación:** escena anterior permanece hasta contacto; vuelo desaparece; una incorporación única; sin pieza suspendida; precio es igual a composición; quitar masa no deja un pedido no válido; reset y navegar no dejan UI bloqueada.
- **Dificultad:** media.
- **Recursos:** navegador; eventualmente los assets definidos en TAC-004.

### [x] TAC-003 — Comprobar build real desde fuente y reparar diferencias

> **Hecho (8 dic 2026):** `scripts/build.mjs` usa la API de esbuild (antes hacía `spawn('esbuild')`, que falla en Windows), limpia `dist/` antes de compilar. Rutas `/`, `/menu`, `/build`, `/checkout` responden 200 con el servidor nuevo.

- **Problema:** el informe no recompiló porque la compilación sobrescribe `dist/`; `npm test` lee el bundle que ya estaba allí. No se puede confirmar su sincronía con `src/` solo por el test.
- **Archivos:** `scripts/build.mjs`, `dist/` (generado), `package.json`.
- **Dependencias:** instalar dependencias (TAC-001 incluye lockfile).
- **Sugerencia:** correr `npm run build` en la siguiente sesión autorizada, revisar el output y después correr tests; `dist/` es salida, no fuente de cambios.
- **Aceptación:** build limpio y pruebas sobre bundle recién creado; rutas directas `/menu`, `/build`, `/checkout` sirven el HTML correcto.
- **Dificultad:** baja.
- **Recursos:** Node/npm.

### [~] TAC-004 — Conseguir, revisar e integrar recursos mínimos de producto

> **Constructor resuelto con ilustración SVG animada (8 dic 2026):** 17 ingredientes con miniatura, caída y capa con animación de integración en `src/illustration.js` (sin archivos de imagen). Verificado en Chrome escritorio y móvil: sin 404 en el constructor. **Sigue pendiente:** las 3 fotos del menú (`assets/media/frutilla.webp`, `galleta.webp`, `mango-fit.webp`).

- **Problema:** las tarjetas de producto refieren fotos que no existen; los drop assets y placed assets tampoco existen. Hoy la caída usa una etiqueta amarilla como fallback y por tanto la interacción se puede probar, pero no comunica comida real.
- **Archivos de destino:** `assets/media/frutilla.webp`, `assets/media/galleta.webp`, `assets/media/mango-fit.webp`; `assets/builder/drop/{id}-drop.webp`; `assets/builder/placed/{id}-placed.webp`; `assets/products/states/`.
- **Dependencias:** material autorizado y consistente del equipo; para fotos, TAC-005 (definir combinaciones reales) puede ser requisito.
- **Sugerencia:** usar `ASSET_GUIDE.md`; primero entregar foto recortada de cada tarjeta y sus combinaciones; después caída/colocada de masa, crema y unas pocas frutas/toppings representativos. Probar alpha y perspectiva contra plato real. Añadir estado completo solo donde exista una composición exacta. No hace falta una foto por cada combinación.
- **Aceptación:** no se activa `onerror` para assets entregados; masa y piezas terminan alineadas al interior sin flotar/atravesar; capas y estado completo nunca duplican ingredientes; placeholders siguen funcionando si un asset opcional falta.
- **Dificultad:** media-alta.
- **Recursos:** fotografía/renders propios con autorización; no modelos externos necesarios.

### [~] TAC-014 — Foto realista del pedido en la pantalla final

- **Hecho (8 dic 2026):** `/checkout` muestra una tarjeta por Tacango. `src/realPhotos.js` elige la foto más parecida (misma masa obligatoria; crema, frutas y toppings suman) y, si no hay ninguna razonable, muestra la ilustración estática del pedido (`compositeSvg`). Tests en `tests/result.test.mjs`.
- **Pendiente:** cargar fotos en `assets/products/real/` y registrarlas en `realPhotos`. Fuentes posibles: fotos de cocina del equipo (carpeta `proceso/`) o imágenes generadas con IA a partir de esas fotos. La generación en vivo por pedido requeriría backend y una API de imágenes con clave: fuera del alcance del prototipo.

### [x] TAC-015 — Antojos de la casa, disponibilidad y pago con QR (8 dic 2026)

- **Antojos de la casa** (`/antojos`, reemplaza al Menú; `/menu` sigue funcionando): 10 combinaciones recomendadas en `products` de `src/catalog.js`, filtradas por masa y por Fit. Foto realista si hay coincidencia exacta en `src/realPhotos.js`; si no, la ilustración.
- **Disponibilidad**: bloque `availability` en `src/catalog.js` (temporada por meses o `soldOut`). Los antojos sin stock dicen «No disponible» con el motivo; en el constructor el ingrediente queda bloqueado. Para la presentación se puede simular otro mes con `?mes=3`. ⚠ Los meses cargados son de ejemplo: **confirmar con el equipo**.
- **Pago** (`/pago`): resumen, nombre y celular (8 dígitos, 6/7), QR generado con `qrcode-generator` (pedido + monto, sin cobro real), vence a los 10 min, o efectivo al recoger. Recién al confirmar se vacía el carrito.
- **Calorías Fit**: campo `kcal` por antojo/ingrediente; mientras sea `null` se muestra «por confirmar». **Pendiente**: gramos por porción para calcularlas — no se inventan valores.
- Tests: `tests/antojos.test.mjs` + flujo de pago en `tests/flow.test.mjs` (18/18).

### [x] TAC-021 — Taco estilo dibujo animado y mejor reparto (9 dic 2026)

- Masas con estilo animado (colores planos y contorno negro) generadas desde las fotos: `assets/builder/masas/<id>-{back,front}-toon.webp` (las fotos originales se conservan).
- El taco se balancea suave mientras armás y rebota (se aplasta y recupera) cada vez que cae un ingrediente. Respeta «reducir movimiento».
- Frutas repartidas parejo de punta a punta, alternando fila de atrás/adelante y mezclando tipos; granola/chocolate en los huecos; todo más arriba para que se vea por encima del borde.

### [x] TAC-020 — Colores e ingredientes de antes (9 dic 2026)

- Vuelve la paleta original (azul `#1746CE`, amarillo `#FFD60A`, rojo `#EE432F`, rosa `#F478AB`, papel `#FAF8EF`).
- Ingredientes otra vez **dibujados** (miniaturas y dentro del taco). Las fotos recortadas quedan guardadas en `assets/builder/recortes/` y listadas en `photoCutouts` (src/cutouts.js), sin usar.
- Se mantienen: taco con foto real sobre plato blanco y nombres de antojos en jerga.

### [x] TAC-019 — Vuelta al diseño anterior del constructor (9 dic 2026, decisión de Andrea)

- Se restauró la pantalla anterior de «Armá el tuyo»: fondo de color, marco «Preparación», tarjetas de ingredientes abajo, resumen y precio en el pie.
- Se conserva: taco con **foto real** de la masa (capas back/front) y relleno sobre la boca, ahora sobre un **plato blanco sin hoja**; nombres de antojos en jerga (paleta e ingredientes: ver TAC-020).
- El mesón con bowls (TAC-017/018) quedó descartado en la interfaz; sus estilos `.mesa-screen` siguen en CSS sin uso.

### [x] TAC-018 — Recortes reales y mesón estilo referencia (9 dic 2026, tarde)

- 9 recortes fotográficos (fondo quitado) en `assets/builder/recortes/`: miel y maní (botellas), chantilly, manjar, yogur, crema de chocolate, chocolate, coco, granola. Alternativas en `recortes/alternativas/`. Registrados en `src/cutouts.js`; `tacoCutouts.yogur` es la versión sin cuchara para dentro del taco.
- Mesón v2: fondo liso rosa Tajibo, plato de cerámica con hoja de plátano al centro, ingredientes en bowls redondos en arco a ambos lados (estilo de la referencia), botellas reales al lado derecho solo en el paso de toppings.
- Corregido: la foto de la masa se estiraba a lo alto (`.tacango-layer img{height:100%}`); ahora mantiene su proporción y se apoya en el plato. Sombra gris de la cuñapé eliminada.
- Verificado: 18/18 pruebas; capturas escritorio 1440 y móvil 390 sin desbordes.
- Faltan fotos: frutilla, mango, guineo, achachairú, cupuazú, galleta tipo oreo (siguen como dibujo).

### [x] TAC-017 — Mesón camba, paleta Tajibo y nombres en jerga (9 dic 2026)

- **Constructor tipo mesón** (referencia Double Good): ingredientes en tarritos alrededor del taco, salsas como botellas («¿Un chorrito?»), taco real al centro sobre hoja de plátano. Código en `src/mesa.js`; los ingredientes vuelan en arco desde el tarrito que tocaste.
- **Masa real en dos capas**: cada foto de masa se recortó en `assets/builder/masas/<id>-back.webp` (cáscara) y `-front.webp` (cara delantera), así el relleno queda *dentro*. La curva de la boca está en `src/shell-layout.json`.
- **Recortes de ingredientes**: `src/cutouts.js` (todo en `null` → se usa el dibujo provisional). Al llegar las 15 fotos de Andrea se recortan y se registran ahí, sin tocar más código.
- **Paleta Tajibo**: verde `#1F7A4D`, amarillo `#F9C80E`, rosa `#E8457F`/`#F7A8CB`, papel `#FBF6E9`, madera `#8A5A33`.
- **Antojos con nombres en jerga**: Yesca (el más barato), Jailón (el más caro), Puro Camba, Bien Pue', Cunumi, Peladingo, Acopaibao, entre otros.
- **Fit = solo masa de avena.** Los antojos Fit aparecen cuando haya fotos reales con masa de avena.
- Verificado: 18/18 pruebas; capturas en Chrome de escritorio (1440) y móvil (390): constructor, antojos, pago y resultado.
- Pendiente: 15 recortes de ingredientes, fotos de antojos de avena, meses de temporada reales, gramos por porción para calorías, precio de la avena (demo Bs 9).

### [x] TAC-016 — Ajustes de Andrea (8 dic 2026, tarde)

- Antojos: solo se muestran los que tienen **foto real** (`realPhotos`) y todos sus ingredientes disponibles; los que faltan quedan listados en `src/realPhotos.js` y aparecen solos al agregar la foto.
- Nada dice «No disponible»: lo fuera de temporada no se muestra (antojos y constructor). Franja **Frutas de temporada · mes** según `availability`; etiqueta «de temporada» en el constructor.
- Pasos «1 Elegí tu masa / 2 Elegí tu antojo»; masas con nombre y descripción.
- Navegación: Inicio (amarillo), Antojos (rosa), Armá el tuyo (rojo) con el mismo gesto inclinado al pasar/activo.
- «Elevación al costado» en todo el sitio: hover (`.lift` y tarjetas/botones) y entrada al hacer scroll (`.reveal`, IntersectionObserver; respeta movimiento reducido).
- Inicio: «¿Con cuál vas?» con descripción y foto; leyenda del hero ya no se superpone a los botones.

## P1 — Contenido verificable y marca aprobada

### [ ] TAC-005 — Confirmar menú, recetas, reglas, precios y datos de ingredientes

- **Problema:** precios son de muestra calculados sumando cada ingrediente; menú tiene 3 productos; composición/allergen fields están vacíos y `informationVerified:false`. Sin esa confirmación no deben mostrarse alérgenos ni afirmaciones nutricionales.
- **Archivos:** `src/catalog.js`, `src/app.js`; posiblemente copy de checkout.
- **Dependencias:** definición por el equipo de producto/negocio.
- **Sugerencia:** confirmar catálogo final Originals/Fit, compatibilidad, toppings/cantidades, precio por producto vs suma de add-ons, ingredientes exactos de masas/cremas/productos, contaminación cruzada y alérgenos. Ingresar únicamente campos respaldados y activar `informationVerified` solo tras visto bueno. La ficha ya permite mostrar esos campos.
- **Aceptación:** todas las recetas/precios aprobadas; información no confirmada mantiene el aviso pendiente; tests validan totales nuevos y alérgenos presentados.
- **Dificultad:** media.
- **Recursos:** responsable de cocina/equipo universitario y lista de precios.

### [ ] TAC-006 — Sustituir el wordmark y validar jerarquía tipográfica

- **Problema:** el logo solicitado todavía es un fallback digital Noto bold, no lettering vernáculo; ruta configurada para SVG no existe. No hay Cartame local.
- **Archivos:** `assets/branding/logo/tacango.svg` (destino sugerido), `assets/fonts/`, `src/catalog.js` (`brandAssets`), `src/app.js` (`logoMarkup()`), `src/style.css`.
- **Dependencias:** diseño aprobado y archivo/fuente con licencia.
- **Sugerencia:** colocar SVG/PNG transparente con proporción adecuada, actualizar `brandAssets.logo`; si entrega una fuente, incluir licencia y modificar `@font-face`/configuración. Verificar nav/footer a anchos desktop y móvil, conservar sans de lectura.
- **Aceptación:** carga en navbar/footer sin fallback, misma escala/alineación, contraste correcto, textos de navegación y precio siguen legibles.
- **Dificultad:** baja-media.
- **Recursos:** logo vectorial y/o fuente vernácula Cartame o sustituto autorizado.

### [ ] TAC-007 — Incorporar video promocional definitivo y evaluar reproducción

- **Problema:** `portada.webm`/poster actuales son provisionales. Video no tiene botón de sonido/control, y autoplay depende de browser.
- **Archivos:** `assets/media/portada.webm`, `assets/media/portada.webp`, `src/app.js` (`home()`), `src/catalog.js` (`promo`).
- **Dependencias:** video final autorizado.
- **Sugerencia:** reemplazar respetando nombre/encoding o actualizar referencia; añadir fallback MP4 si el equipo de browser lo requiere; probar reduced data/autoplay móvil y texto/contraste sobre diferentes cuadros. Mantener muted/autoplay seguro y acceso de sonido si se confirma requisito.
- **Aceptación:** poster se ve si video no carga, botones enteros en móvil, video no bloquea interacción y ocupa tamaño razonable.
- **Dificultad:** baja-media.
- **Recursos:** video final con derechos claros y poster.

### [ ] TAC-008 — Reconciliar documentación histórica y guías de assets

- **Problema:** `ART_DIRECTION.md`, `DESIGN_SYSTEM.md`, `UX_FLOW.md`, `ANIMATION_SPEC.md` contradicen la V2 actual. `ASSET_LICENSES.md` y `ASSET_GUIDE.md` requieren cotejo con archivos reales; el logo listado no está en la ruta del código.
- **Archivos:** `docs/ART_DIRECTION.md`, `DESIGN_SYSTEM.md`, `UX_FLOW.md`, `ANIMATION_SPEC.md`, `ASSET_LICENSES.md`, `ASSET_GUIDE.md`.
- **Dependencias:** configuración de catálogo y diseño aprobados.
- **Sugerencia:** actualizar o marcar explícitamente V1/obsoleto y hacer que cada ruta/licencia exista. Mantener el análisis original como historial, no eliminarlo.
- **Aceptación:** ningún documento activo describe paleta, navegación, layout o animaciones distintos del código; el inventario separa recursos presentes y pendientes.
- **Dificultad:** baja.
- **Recursos:** decisiones/revisión del dueño del proyecto.

## P2 — Calidad visual, accesibilidad y robustez

### [ ] TAC-009 — Auditar responsive y accesibilidad de overlays

- **Problema:** hay media queries y botones táctiles, pero no hay tests de viewport, lector, foco o gestos físicos. Ficha y carrito tienen role dialog; se debe validar foco/escape/retorno.
- **Archivos:** `src/style.css`, `src/scene.css`, `src/app.js`, pruebas.
- **Dependencias:** TAC-002; assets de menú aportan visual fidelity, no bloquean evaluación de layout.
- **Sugerencia:** probar 320/375px, tablet y 1440×900; tab/shift-tab/enter/escape; zoom 200%; reduced motion; pointer long press y desplazamiento cancelado. Confirmar que el navbar y botones no se recortan y el plato sigue visible.
- **Aceptación:** flujos principales utilizables por teclado y toque, ningún control oculta el escenario o precio, modales/popover enfocables y cerrables.
- **Dificultad:** media.
- **Recursos:** navegador/emulador.

### [ ] TAC-010 — Afinar catálogo y placeholders del menú

- **Problema:** existe composición del catálogo y los fallbacks, pero solo tres productos y cajas de placeholder actualmente neutras. No confirmar si las fotos fallan visualmente hasta suplir recursos.
- **Archivos:** `src/catalog.js`, `src/app.js`, `src/style.css`, `assets/media/`.
- **Dependencias:** TAC-004 y TAC-005.
- **Sugerencia:** revisar número final de columnas, crops y nombres largos con fotos autorizadas, evitar repetir la misma imagen de producto.
- **Aceptación:** filtros tienen resultado adecuado, cada tarjeta muestra producto identificable, precio aprobado y acción que funciona.
- **Dificultad:** media.
- **Recursos:** fotos y menú final.

### [ ] TAC-011 — Medir rendimiento y recursos

- **Problema:** `updateScene()` reconcilia capas y precarga imágenes completas, pero no hay métricas de navegación, peso o dispositivos débiles. Hero video inicia al cargar Home.
- **Archivos:** `src/app.js`, `src/scene.js`, `src/style.css`, assets.
- **Dependencias:** TAC-004/TAC-007 proveen archivos finales.
- **Sugerencia:** medir tamaño WebP/WebM, cargar imágenes no visibles de forma diferida, evitar preload de todos los estados, probar Android de gama media y disable/unsupported WAAPI path.
- **Aceptación:** carga inicial aceptable, transiciones sin bloqueos y menú/compra siguen operativos ante fallos del recurso opcional.
- **Dificultad:** media.
- **Recursos:** hardware/browser de prueba.

## P3 — Opcionales/futuro

### [ ] TAC-012 — Investigar e implementar renderizador GLB (solo con activos adecuados)

- **Problema:** el catálogo guarda configuración 2.5D; no hay dependencia ni loader 3D.
- **Archivos:** futura separación `src/features/scene3d/` o extensión controlada de `src/scene.js`, `package.json`, `assets/models/`.
- **Dependencias:** modelos GLB autorizados de las dos masas y piezas, presupuesto de rendimiento, TAC-002/004 resueltos.
- **Sugerencia:** prototipo aislado con un solo modelo, carga diferida, límites de calidad móvil, error fallback a escena 2.5D; medir antes de reemplazar composición aprobada.
- **Aceptación:** rotación táctil accesible, rendimiento aceptable, sin bloquear selección/carrito, archivos y licencia documentados.
- **Dificultad:** alta.
- **Recursos:** GLB/texturas autorizados, dispositivo de prueba.

### [ ] TAC-013 — Evaluar orden real o integración comercial

- **Problema:** el producto únicamente simula confirmación; no hay backend/pago.
- **Archivos:** fuera del alcance del prototipo actual.
- **Dependencias:** decisión formal del negocio y requisitos de privacidad/operación.
- **Aceptación:** no iniciar hasta que se definan procesos, responsables y seguridad; hoy el aviso de pedido de prueba debe conservarse.
- **Dificultad:** alta.
- **Recursos:** decisión del equipo y plataforma/back-end futuro.

## Responsabilidades

### Desarrollador

- TAC-001 a TAC-003 para reproducibilidad y verificación del flujo.
- Ajustes del estado y animación de TAC-002.
- Integrar y calibrar recursos, luego someter el logo/video responsive (TAC-004, 006, 007, 009–011).
- Mantener en UI el estado de composición pendiente hasta que el equipo entregue evidencia.
- Actualizar la documentación que hoy describe V1.

### Recursos que debe proporcionar el equipo

- Logo SVG/PNG y/o fuente Cartame con licencia clara.
- Video promocional final y póster.
- Fotografías/renders transparentes, en perspectiva consistente, para menú, drop y placed; estados completos selectivos.
- Recetas aprobadas y fichas de masas, cremas y toppings; alérgenos y posibles trazas confirmadas.
- Precios comerciales, categorías y decisión final de Originals/Fit.
- Aprobación de uso de los videos/fotografías de proceso para derivar assets de distribución.

### Decisiones pendientes del equipo

- Recetario exacto de cada producto y compatibilidad de ingredientes.
- Reglas: obligatorios de masa/crema, límites y cantidades de frutas/toppings, composición al retirar base.
- Precio base/producto versus suma de ingredientes, cantidad de toppings incluida y política de Fit.
- Si se desea audio/control en Hero y si se requiere imagen completa por ciertos estados.
- Si una futura experiencia 3D aporta suficiente valor frente al 2.5D ya aprobado.

## Riesgos y limitaciones

### Confirmados

- No hay backend ni pago; el checkout es una simulación local.
- `package-lock.json` ausente y test harness en `/tmp` no portable.
- Fotos del menú y directorios de drop/placed/state completos referenciados no existen.
- Path de logo de catálogo inexistente; `assets/media/marca.svg` solo se usa como favicon.
- Datos de receta/alérgenos y precios no verificados.
- Pruebas automáticas leen `dist`; el build no se repitió durante este análisis restringido.
- Documentación V1 contradice apariencia/flujo actuales.
- No se verificó visualmente en navegador real.
- Referencias externas o videos recopilados no se pueden reutilizar sin comprobar licencias.

### Riesgos potenciales que hay que validar

- El CSS del constructor usa alto viewport fijo, `overflow:hidden` y mínimo de 650 px desktop; móviles bajos o teclado virtual podrían recortar contenido.
- Captura de solo `prefers-reduced-motion` al iniciar; si el usuario cambia esa preferencia durante una sesión, no se actualiza hasta recargar.
- La capa de información no tiene manejo visible de foco avanzado (trampa/retorno) y el gesto debe probarse en touch real.
- Si se retira base, permanecen ingredientes dependientes y precio; selección final puede ser inválida aunque `addSelection()` la rechace.
- El checkout hace `JSON.parse(localStorage...)` sin try/catch local; almacenamiento corrupto podría romper la vista de confirmación.
- Cada línea de UI se construye mediante HTML string; mantener `esc()` para valores dinámicos al extender contenido.
- La ruta de servidor de desarrollo es Python estático, sin hot reload. `npm start` puede no enlazar en entornos sandbox.

