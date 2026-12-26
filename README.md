# Lechero — web y branding

Entrega independiente de prototipos web y recursos de marca. La demostración se publica en [GitHub Pages](https://lechero.io/). No incluye la aplicación móvil, la API ni el historial del monorepo.

## Abrir localmente

Requiere Python 3, sin instalar paquetes. Desde la raíz de este repositorio:

```sh
python3 -m http.server 4177 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:4177/`. La entrada conduce al Home de Rochele. Si el puerto está ocupado, elegir otro. Usar HTTP: los módulos y las solicitudes de recursos no funcionan correctamente con `file://`.

## Contenido

Las cuatro páginas usan la misma barra fija de [navegación y descarga](assets/navbar.js) con [estilos compartidos](assets/navbar.css). Los enlaces anteriores con `#beneficios`, `#planes` y `#rochele` redirigen a esas mismas páginas.

- [Beneficios](beneficios/) presenta las ventajas de organizar y participar con una animación controlada por el desplazamiento.
- [Planes](planes/) abre el carrusel 3D de botellas con Entera al centro.
- [Rochele](rochele/) conserva el carrusel y el recorrido circular. La demo incluye [Organizar](rochele/?rol=organizar#demo) y [Participar](rochele/?rol=participar#demo) con datos de prueba.
- Para activar las descargas, completa las URL de App Store y Google Play en `stores` dentro de [navbar.js](assets/navbar.js). Hasta entonces el selector ofrece probar la demo.
- [Inicio](index.html) presenta la app.
- [Manual original completo](attachments/branding-lecheros.html): conserva exactamente los bytes recibidos y sus ocho imágenes.
- [Manual ampliado](artifacts/brand-kit/branding-lecheros.html): recursos de marca y pack enlazado; no es idéntico al manual original.

## Video de Beneficios

El [máster 4K](artifacts/masters/beneficios-4k.mp4) contiene 240 fotogramas a 24 fps. El proceso de exportación corrige la etiqueta, reencuadra y genera los fotogramas intermedios mediante flujo óptico. Produce un MP4 H.264 de 960 × 800 a 48 fps, un índice de fotogramas y una portada. Las coordenadas de la etiqueta corresponden a este máster. Tras esa exportación, prepare-light.py genera la versión móvil de 576 × 480 con la misma duración y los mismos 480 cuadros.

El desplazamiento controla la apertura de la caja y el llenado del vaso en ambos sentidos. El último fotograma se recorta en un segundo canvas para separar el vaso del fondo y mostrar las cinco características de Lechero. El contorno de film.js corresponde al encuadre de 960 × 800. WebCodecs decodifica grupos independientes de ocho fotogramas del mismo MP4 y conserva hasta cuatro grupos cercanos. Si el navegador no lo admite, se usa la posición de reproducción del video. Al activar el ahorro de datos o la preferencia de movimiento reducido, el video espera a que pulses reproducir. El desplazamiento es libre y la barra del reproductor permite volver a cualquier momento.

Para regenerar el video y la portada desde la raíz del proyecto

```sh
uv run --with av --with opencv-python-headless --with imageio-ffmpeg tools/prepare-benefits.py artifacts/masters/beneficios-4k.mp4
```

## Recorrido de Rochele

El Home utiliza fuentes, Lenis y medios locales. En escritorio, la rueda recorre la toma en ambas direcciones. La barra espaciadora avanza por capítulos. En móvil se carga solo el tramo de entrada (96 cuadros). Con movimiento reducido se muestran imágenes fijas. El botón «Ver tráiler» reproduce el MP4 con audio en ambos modos.

El archivo `assets/inicio/media/rochele-4k.mp4` es el original del 22 de diciembre de 2026, con 240 fotogramas a 24 fps en 3840 × 2160. El recorrido de Inicio usa un MP4 a 48 fps con interpolación de movimiento calculada durante la exportación. WebCodecs recibe grupos de 16 cuadros y conserva hasta cuatro grupos cerca de la posición que marca el scroll. En escritorio se usan 480 cuadros de giro.mp4. En móvil se usa pasos.mp4. El recorte de detalle se solicita solo tras una pausa en escritorio. Si no hay WebCodecs se usan las hojas WebP originales y, donde esté disponible, la interpolación WebGL.

Para volver a generar las secuencias de Inicio y sus índices

```sh
uv run --with av --with imageio-ffmpeg --with opencv-python-headless tools/prepare-walk.py
```

Para regenerar las hojas y los mapas con un vídeo del mismo formato, desde la raíz del repositorio:

```sh
uv run --with opencv-python-headless tools/prepare-orbit.py
```

Al sustituir el vídeo también deben actualizarse los tres retratos de `media/`.

## Rendimiento

Tras actualizar los medios de origen o las importaciones de Three.js, regenera los archivos derivados desde la raíz.

```sh
uv run --with av --with imageio-ffmpeg tools/prepare-light.py
sh tools/build-three.sh
```

Con Chrome instalado y el servidor local en el puerto 4177, ejecuta las pruebas en contextos nuevos de Playwright.

```sh
npm install --prefix /tmp/lechero-tests playwright@1.62.1
NODE_PATH=/tmp/lechero-tests/node_modules node tools/performance.cjs
```

El límite de carga suma los cuerpos de las respuestas completadas hasta 2,2 segundos después del evento load, en KiB y sin compresión HTTP. Se comprueban también la galería, el recorrido de ida y vuelta del vaso, los triángulos dibujados en Planes, la pausa, el cambio de plan, la fila final y el inicio de la escena de Rochele. Los cuadros dibujados son una señal de regresión y dependen del equipo.

La prueba de continuidad usa Brave en macOS, con 8 Mbps y 70 ms de latencia simulada. Mide intervalos entre dibujos durante el primer desplazamiento y el regreso en Inicio y Beneficios. Falla cuando el intervalo máximo supera 120 ms o el percentil 95 supera 45 ms. Estas métricas miden dibujos en canvas y no garantizan la frecuencia física de la pantalla.

```sh
NODE_PATH=/tmp/lechero-tests/node_modules node tools/scroll.cjs
```

## Límites actuales

Las animaciones no están aprobadas. Los experimentos rechazados y los vídeos ajenos de diagnóstico no se incluyen.

Los planes y precios son referencias de diseño pendientes de validación comercial. Esta web no procesa compras, suscripciones ni pagos. GitHub Pages sirve la raíz de la rama `main` como sitio estático.

## Dependencias y recursos

Algunas páginas requieren internet: Google Fonts, Lenis 1.1.13 y mp4box 0.5.2 mediante jsDelivr, Three.js 0.160.0 mediante jsDelivr y mp4box 0.5.2 mediante unpkg. También se conservan las fuentes y bibliotecas locales que utilizan las experiencias. El navegador debe admitir módulos JavaScript; las experiencias 3D requieren WebGL.

Los recursos de marca incluyen imágenes, SVG y un ZIP con siete imágenes de Rochele y sus instrucciones de generación. No son modelos 3D editables. No se otorga aquí una licencia nueva para arte, fuentes o bibliotecas de terceros; revisar sus condiciones antes de redistribuir o usar comercialmente.

## Procedencia

Se seleccionaron 93 archivos fuente del trabajo integrado, conservando su estructura relativa. Solo se ajustaron los enlaces y avisos del portal para retirar experimentos excluidos; se añadieron esta guía y la entrada raíz. Se excluyen chats, registros locales, configuración de máquina, informes históricos, aplicación móvil, API y el historial Git anterior.

SHA-256 del manual original: `10a9d96bf6f532bbe89cb9b355c5c94260be676ecfd579b724ee8b4075df4dd3`.
