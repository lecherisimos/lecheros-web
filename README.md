# Lecheros — web y branding

Entrega independiente de prototipos web y recursos de marca. No es una versión aprobada para producción ni un despliegue. No incluye la aplicación móvil, la API ni el historial del monorepo.

## Abrir localmente

Requiere Python 3, sin instalar paquetes. Desde la raíz de este repositorio:

```sh
python3 -m http.server 4177 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:4177/`. La entrada conduce al Home de Rochele. Si el puerto está ocupado, elegir otro. Usar HTTP: los módulos y las solicitudes de recursos no funcionan correctamente con `file://`.

## Contenido

- [Home](artifacts/prompt-lab/novu/): recorrido de Rochele, tráiler 4K y carrusel de seis retratos.
- [Beneficios](artifacts/prompt-lab/benefits-film/): versión actual con imágenes estáticas.
- [Planes](artifacts/prompt-lab/sunfizz/): prototipo de geometría y carrusel.
- [Rochele](artifacts/prompt-lab/moo-moo/): experiencia independiente.
- [Portal](artifacts/prompt-lab/): navegación entre experiencias.
- [Manual original completo](attachments/branding-lecheros.html): conserva exactamente los bytes recibidos y sus ocho imágenes.
- [Manual ampliado](artifacts/brand-kit/branding-lecheros.html): recursos de marca y pack enlazado; no es idéntico al manual original.

## Recorrido de Rochele

El Home utiliza fuentes, Lenis y medios locales. En escritorio, la rueda recorre la toma en ambas direcciones. La barra espaciadora avanza por capítulos y vuelve al inicio. En móvil y con movimiento reducido se muestran imágenes fijas. El botón «Ver tráiler 4K» reproduce el MP4 con audio en ambos modos.

El archivo `artifacts/prompt-lab/novu/media/rochele-4k.mp4` es el original del 22 de diciembre de 2026, con 240 fotogramas a 24 fps en 3840 × 2160. Para desplazar la escena, `recorrido.js` carga hasta cuatro hojas WebP de `media/scroll/` a la vez. Cada hoja contiene nueve cuadros de 1280 × 720 en una cuadrícula de 3 × 3, en orden de lectura. Al detenerse, se busca el fotograma correspondiente en el MP4. Para cambiar de toma hay que sustituir también las hojas y los tres retratos de `media/`.

## Límites actuales

Las animaciones no están aprobadas. Beneficios usa imágenes, no una película generada. Los experimentos rechazados y los vídeos ajenos de diagnóstico no se incluyen.

Los planes y precios son referencias de diseño pendientes de validación comercial. Esta web no procesa compras, suscripciones ni pagos. Publicar el código no activa GitHub Pages ni otro alojamiento.

## Dependencias y recursos

Algunas páginas requieren internet: Google Fonts, Lenis 1.1.13 y mp4box 0.5.2 mediante jsDelivr, Three.js 0.160.0 mediante jsDelivr y mp4box 0.5.2 mediante unpkg. También se conservan las fuentes y bibliotecas locales que utilizan las experiencias. El navegador debe admitir módulos JavaScript; las experiencias 3D requieren WebGL.

Los recursos de marca incluyen imágenes, SVG y un ZIP con siete imágenes de Rochele y sus instrucciones de generación. No son modelos 3D editables. No se otorga aquí una licencia nueva para arte, fuentes o bibliotecas de terceros; revisar sus condiciones antes de redistribuir o usar comercialmente.

## Procedencia

Se seleccionaron 93 archivos fuente del trabajo integrado, conservando su estructura relativa. Solo se ajustaron los enlaces y avisos del portal para retirar experimentos excluidos; se añadieron esta guía y la entrada raíz. Se excluyen chats, registros locales, configuración de máquina, informes históricos, aplicación móvil, API y el historial Git anterior.

SHA-256 del manual original: `10a9d96bf6f532bbe89cb9b355c5c94260be676ecfd579b724ee8b4075df4dd3`.
