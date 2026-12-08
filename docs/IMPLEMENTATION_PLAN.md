# Implementación

La primera entrega funcional usa HTML estático, JavaScript en módulos de origen y un bundle empaquetado con esbuild. Las dependencias de compilación son mínimas. No hay framework de servidor ni backend.

```sh
cd tacango-site
npm run build
npm start
```

Abrí `http://127.0.0.1:5173`. Para comprobar la compra simulada, recorré las cuatro etapas, agregá el producto, abrí el pedido, cambia su cantidad y confirmá. La prueba automatizada del recorrido se ejecuta con `npm test` en el entorno que tenga instalado jsdom.

Los precios del catálogo se expresan en bolivianos y son provisionales. Actualizarlos en `src/catalog.js` cuando se definan precios y recetas. El póster de hero y el video local son provisionales y se pueden reemplazar en `src/catalog.js`. El video promocional final puede sustituir `assets/media/portada.webm` y su portada en `assets/media/portada.webp`.

El sitio permanece local. La prueba utiliza el DOM virtual para comprobar navegación funcional. El entorno restringido no permite abrir un navegador con interfaz ni enlazar un servidor de vista previa al loopback. La composición visual debe revisarse en el navegador normal del equipo.
