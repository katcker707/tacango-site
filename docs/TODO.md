# Tacango Web — lista de trabajo pendiente

Checklist del siguiente desarrollador. Las prioridades reflejan dependencias del prototipo y recursos hoy inexistentes. No se repite como pendiente aquello que ya está en código y cubierto por pruebas, salvo la verificación que aún no se puede asegurar.

## P0 — Completar y hacer reproducible el prototipo

### [ ] TAC-001 — Hacer reproducibles las pruebas fuera de esta máquina

- **Problema:** `tests/*.test.mjs` resuelve JSDOM mediante `createRequire('/tmp/tacango-qa-engine/jsdom.cjs')`, que solo existe en el entorno actual; `package.json` no declara JSDOM ni hay lockfile. El `npm test` observado pasó, pero no se puede transferir así.
- **Archivos:** `package.json`, `tests/animation.test.mjs`, `tests/flow.test.mjs`; nuevo `package-lock.json`.
- **Dependencias:** ninguna externa al proyecto.
- **Sugerencia:** declarar una versión de jsdom como devDependency, sustituir `createRequire` absoluto por import normal y crear lockfile. Confirmar que el runner prepara `dist/` antes de que los test lean bundle, o hacer pruebas sobre módulos/build temporal.
- **Aceptación:** en un checkout limpio `npm ci`, `npm run build` y `npm test` funcionan sin archivos de `/tmp`.
- **Dificultad:** baja.
- **Recursos:** no requiere recursos del equipo.

### [ ] TAC-002 — Verificar animación en navegador y cerrar casos de borde de estado

- **Problema:** las pruebas de animación simulan WAAPI. No prueban fotogramas visibles, alpha, punto óptico de contacto ni dispositivos. Al quitar la masa, los ingredientes de crema/fruta/topping permanecen seleccionados y contribuyen al precio, aunque el escenario se vea vacío. Los botones de progreso permiten saltar a etapas sin cumplir el paso previo.
- **Archivos:** `src/app.js`, `src/scene.js`, `src/scene.css`, `src/catalog.js`, `tests/animation.test.mjs`, `tests/flow.test.mjs`.
- **Dependencias:** TAC-001 facilita runner reproducible; las fotos definitivas mejoran la comprobación, pero se pueden probar los placeholders primero.
- **Sugerencia:** ejecutar build y probar `/build` a 1440×900 y móvil; grabar/ver el recurso desde arriba hasta su contacto; comprobar rápido varios ids, doble toque, eliminar masa, reiniciar/navegar durante caída, back/forward. Decidir si quitar masa debe limpiar las selecciones dependientes o bloquearse; decidir reglas de progreso. Mantener selección y precio coherentes.
- **Aceptación:** escena anterior permanece hasta contacto; vuelo desaparece; una incorporación única; sin pieza suspendida; precio es igual a composición; quitar masa no deja un pedido no válido; reset y navegar no dejan UI bloqueada.
- **Dificultad:** media.
- **Recursos:** navegador; eventualmente los assets definidos en TAC-004.

### [ ] TAC-003 — Comprobar build real desde fuente y reparar diferencias

- **Problema:** el informe no recompiló porque la compilación sobrescribe `dist/`; `npm test` lee el bundle que ya estaba allí. No se puede confirmar su sincronía con `src/` solo por el test.
- **Archivos:** `scripts/build.mjs`, `dist/` (generado), `package.json`.
- **Dependencias:** instalar dependencias (TAC-001 incluye lockfile).
- **Sugerencia:** correr `npm run build` en la siguiente sesión autorizada, revisar el output y después correr tests; `dist/` es salida, no fuente de cambios.
- **Aceptación:** build limpio y pruebas sobre bundle recién creado; rutas directas `/menu`, `/build`, `/checkout` sirven el HTML correcto.
- **Dificultad:** baja.
- **Recursos:** Node/npm.

### [ ] TAC-004 — Conseguir, revisar e integrar recursos mínimos de producto

- **Problema:** las tarjetas de producto refieren fotos que no existen; los drop assets y placed assets tampoco existen. Hoy la caída usa una etiqueta amarilla como fallback y por tanto la interacción se puede probar, pero no comunica comida real.
- **Archivos de destino:** `assets/media/frutilla.webp`, `assets/media/galleta.webp`, `assets/media/mango-fit.webp`; `assets/builder/drop/{id}-drop.webp`; `assets/builder/placed/{id}-placed.webp`; `assets/products/states/`.
- **Dependencias:** material autorizado y consistente del equipo; para fotos, TAC-005 (definir combinaciones reales) puede ser requisito.
- **Sugerencia:** usar `ASSET_GUIDE.md`; primero entregar foto recortada de cada tarjeta y sus combinaciones; después caída/colocada de masa, crema y unas pocas frutas/toppings representativos. Probar alpha y perspectiva contra plato real. Añadir estado completo solo donde exista una composición exacta. No hace falta una foto por cada combinación.
- **Aceptación:** no se activa `onerror` para assets entregados; masa y piezas terminan alineadas al interior sin flotar/atravesar; capas y estado completo nunca duplican ingredientes; placeholders siguen funcionando si un asset opcional falta.
- **Dificultad:** media-alta.
- **Recursos:** fotografía/renders propios con autorización; no modelos externos necesarios.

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

