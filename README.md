# Lecheros — web y branding

Entrega independiente de prototipos web y recursos de marca. La demostración se publica en [GitHub Pages](https://lecherisimos.github.io/lecheros-web/). No incluye la aplicación móvil, la API ni el historial del monorepo.

## Abrir localmente

Requiere Python 3, sin instalar paquetes. Desde la raíz de este repositorio:

```sh
python3 -m http.server 4177 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:4177/`. La entrada conduce al Home de Rochele. Si el puerto está ocupado, elegir otro. Usar HTTP: los módulos y las solicitudes de recursos no funcionan correctamente con `file://`.

## Contenido

Las cuatro páginas usan la misma barra fija de [navegación y descarga](artifacts/prompt-lab/navbar.js) con [estilos compartidos](artifacts/prompt-lab/navbar.css). Los enlaces anteriores con `#beneficios`, `#planes` y `#rochele` redirigen a esas mismas páginas.

- [Beneficios](artifacts/prompt-lab/benefits-film/) sincroniza el video del 23 de diciembre con el scroll en ambas direcciones.
- [Planes](artifacts/prompt-lab/sunfizz/) abre el carrusel 3D de botellas con Entera al centro.
- [Rochele](artifacts/prompt-lab/moo-moo/) conserva el carrusel y el recorrido circular. La demo incluye [Organizar](artifacts/prompt-lab/moo-moo/?rol=organizar#demo) y [Participar](artifacts/prompt-lab/moo-moo/?rol=participar#demo) con datos de prueba.
- Para activar las descargas, completa las URL de App Store y Google Play en `stores` dentro de [navbar.js](artifacts/prompt-lab/navbar.js). Hasta entonces el selector ofrece probar la demo.
- [Portal](artifacts/prompt-lab/): navegación entre experiencias.
- [Manual original completo](attachments/branding-lecheros.html): conserva exactamente los bytes recibidos y sus ocho imágenes.
- [Manual ampliado](artifacts/brand-kit/branding-lecheros.html): recursos de marca y pack enlazado; no es idéntico al manual original.

## Video de Beneficios

El [máster 4K](artifacts/masters/beneficios-4k.mp4) contiene 240 fotogramas a 24 fps. El navegador carga hojas WebP de cuatro cuadros a 1280 × 720, mezcla cuadros contiguos y mantiene hasta siete hojas decodificadas. El recorrido es silencioso. En móvil se reencuadra el mismo material horizontal. Con movimiento reducido se usan tres fotogramas fijos.

Para regenerar las hojas con un máster de las mismas características, ejecuta desde la raíz del proyecto

```sh
uv run --with opencv-python-headless tools/prepare-benefits.py artifacts/masters/beneficios-4k.mp4
```

## Recorrido de Rochele

El Home utiliza fuentes, Lenis y medios locales. En escritorio, la rueda recorre la toma en ambas direcciones. La barra espaciadora avanza por capítulos. En móvil y con movimiento reducido se muestran imágenes fijas. El botón «Ver tráiler» reproduce el MP4 con audio en ambos modos.

El archivo `artifacts/prompt-lab/novu/media/rochele-4k.mp4` es el original del 22 de diciembre de 2026, con 240 fotogramas a 24 fps en 3840 × 2160. La versión de escritorio carga 15 hojas de 16 recortes WebP de 480 × 540. Cada hoja organiza los fotogramas en una cuadrícula de 4 × 4. El fondo de estudio se extiende con un degradado y una máscara suave.

Con WebGL 2, `interpolacion.js` utiliza el flujo óptico bidireccional de `motion.png` para calcular las posiciones intermedias de cada fotograma al ritmo de refresco de la pantalla. Sin WebGL 2 se usa mezcla de imágenes en Canvas 2D. Al detenerse, se recupera el detalle del MP4 original. La interpolación se aplica únicamente al recorrido.

Para regenerar las hojas y los mapas con un vídeo del mismo formato, desde la raíz del repositorio:

```sh
uv run --with opencv-python-headless tools/prepare-orbit.py
```

Al sustituir el vídeo también deben actualizarse los tres retratos de `media/`.

## Límites actuales

Las animaciones no están aprobadas. Los experimentos rechazados y los vídeos ajenos de diagnóstico no se incluyen.

Los planes y precios son referencias de diseño pendientes de validación comercial. Esta web no procesa compras, suscripciones ni pagos. GitHub Pages sirve la raíz de la rama `main` como sitio estático.

## Dependencias y recursos

Algunas páginas requieren internet: Google Fonts, Lenis 1.1.13 y mp4box 0.5.2 mediante jsDelivr, Three.js 0.160.0 mediante jsDelivr y mp4box 0.5.2 mediante unpkg. También se conservan las fuentes y bibliotecas locales que utilizan las experiencias. El navegador debe admitir módulos JavaScript; las experiencias 3D requieren WebGL.

Los recursos de marca incluyen imágenes, SVG y un ZIP con siete imágenes de Rochele y sus instrucciones de generación. No son modelos 3D editables. No se otorga aquí una licencia nueva para arte, fuentes o bibliotecas de terceros; revisar sus condiciones antes de redistribuir o usar comercialmente.

## Procedencia

Se seleccionaron 93 archivos fuente del trabajo integrado, conservando su estructura relativa. Solo se ajustaron los enlaces y avisos del portal para retirar experimentos excluidos; se añadieron esta guía y la entrada raíz. Se excluyen chats, registros locales, configuración de máquina, informes históricos, aplicación móvil, API y el historial Git anterior.

SHA-256 del manual original: `10a9d96bf6f532bbe89cb9b355c5c94260be676ecfd579b724ee8b4075df4dd3`.
