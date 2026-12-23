# Lecheros · Beneficios

## Prompt para el generador de video

Selecciona el modo video y pega el siguiente bloque. Si tienes una referencia de la caja con el logotipo aprobado, adjúntala como primer fotograma. Elige 10 segundos, 16:9 y la máxima calidad nativa disponible. El objetivo de entrega es 3840 × 2160 a 60 fps cuando el modelo lo permita.

```text
Create one continuous 10-second premium 3D product animation for Lecheros, a Peruvian mobile app. The film will be scrubbed forward and backward by the viewer's scroll. Deliver a moving full-frame video with one action and one camera, silent, with no cuts. Every frame must work as a clean print-quality still.

ART DIRECTION
A single sealed gable-top paper milk carton, tactile satin indigo #3D3B8E stock, deep indigo #2C2A66 side panel, folded seams, a white wave along the bottom edge and three tiny butter yellow #FED766 diagonal stripes on the side. The front reads exactly “Lecheros” once in rounded white Fredoka lettering. Keep that print locked to the paper. One empty clear slightly tapered drinking tumbler with a thick optical base on a seamless deep turquoise #0B8F8A studio cyclorama matching the original Lecheros benefits page. Large diffused key from upper left, soft contact shadow, gentle rim reflections, high-end tabletop macro advertising, realistic fluid simulation, clean silhouette.

COMPOSITION
Landscape 16:9. Reserve the upper 38 percent for centered white HTML headlines in the first two scenes. Start at x=50 percent, y=58 percent. Keep clear space for the live statistics in the bottom 22 percent around the midpoint. As the stream drops, track smoothly toward x=72 percent, leaving the left 47 percent entirely clear for the last scene. Keep the top and bottom 10 percent free of objects throughout. Camera is slightly above the rim, 65 mm lens, steady horizon. Keep carton and glass in focus. Milk must be clearly white against turquoise.

CHOREOGRAPHY
0.0–1.5 s. Start with a poised, closed carton suspended above the empty glass. It tips slightly, flexes under pressure, then the center fold swells. Slowly push closer.
1.5–2.9 s. A single playful pressure burst tears the carton along its central seam. Two connected paper halves peel outward in slow motion. A sculptural crown of glossy whole milk unfurls between them with a few satellite droplets. Keep the paper intact on each side.
2.9–6.6 s. Gravity takes over. The milk stretches into a substantial cohesive ribbon accelerating straight down. Track down alongside the ribbon as the two carton halves leave through the top. Reveal the glass and follow the first impact inside it. The liquid curls against the inner wall, building a concave wave and tiny bubbles. By exactly 6.6 seconds the glass is half full, rim at 45 percent frame height, base at 77 percent, centered at x=72 percent. A continuous stream still enters from above. Ease camera velocity to zero at this point.
6.6–9.2 s. Keep that exact camera and lighting. Fill to just below the rim. The ribbon narrows and detaches naturally. A small crown forms inside the glass, one last drop lands and sends out concentric ripples.
9.2–10.0 s. Let the surface settle. End with just the full glass on the right, a crisp white meniscus and soft turquoise caustics. Hold the final composition completely still for the last 0.3 seconds.

Maintain consistent glass geometry and liquid volume, believable gravity, short shutter for sharp droplets, smooth motion at a constant frame rate, no direction reversal or baked-in looping. No human hands, faces, mascots, cows, bottles, straws, casino symbols, fire, smoke, confetti, shards, extra packaging, subtitles, UI, other lettering, watermarks, camera shake, jump cuts, flicker or motion smear.
```

## Versión móvil

Sustituye COMPOSITION por el bloque siguiente. En CHOREOGRAPHY cambia también las coordenadas del empalme a x=50 %, borde a 54 % y base a 75 %. Genera una toma vertical propia para mantener la caja y el vaso dentro del encuadre.

```text
Portrait 9:16, 2160 × 3840 if supported. Reserve the upper 45 percent as completely clean deep turquoise #0B8F8A for live mobile UI. Keep the action centered horizontally on x=50 percent and contained between y=46 and y=76 percent, including the droplets. Recompose both the camera move and the size of the props for this space. Keep the whole tumbler visible at the end. Soft shadows must stay inside the frame.
```

## Si el generador necesita dos clips

1. Genera A con la dirección artística y los primeros 6,6 segundos. Termina con el chorro continuo, el vaso a la mitad y la cámara quieta.
2. Exporta el último cuadro de A sin compresión y úsalo como imagen inicial de B. Conserva la referencia, semilla y lente si la herramienta lo permite. Pega la dirección artística, la composición y el bloque siguiente.
3. Une las tomas con corte directo. Elimina el fotograma repetido y comprueba la continuidad del borde, el nivel y la velocidad del chorro en ambos sentidos. Si hay un salto, vuelve a generar B desde el mismo cuadro.

```text
Continue from the exact supplied first frame for 3.4 seconds. Lock the camera, glass, shadow, reflections, exposure, background and stream position to that frame. Start immediately with the incoming fluid already moving. From 0.0 to 2.6 seconds, the half-full tumbler fills to just below the rim. The stream tapers and separates, a small crown rises inward and a single final droplet makes ripples. From 2.6 to 3.4 seconds let the ripples settle, holding the final 0.3 seconds still. The carton stays out of frame. No cuts, zoom, new objects, overlays or text.
```

## Sincronización con la página original

El archivo `artifacts/prompt-lab/benefits-film/index.html` ya gestiona el scroll reversible, los tres textos, los saltos de escena y los dos encuadres. Revisa los seis PNG de `artifacts/rochele-film-keyframes/v2/` como referencia de composición y espacio para texto. La nueva secuencia usa la caja y el vaso como protagonistas.

| Escena existente | Instante del video | Acción |
| --- | --- | --- |
| Conserva | Inicio | Caja cerrada |
| Recupera | Empalme a los 6,6 s | Chorro continuo y vaso a la mitad |
| Recibe | Final a los 10 s | Vaso lleno y superficie en reposo |

Si produces una sola toma, córtala a los 6,6 s para alimentar los dos tramos del reproductor original. Exporta cada orientación como dos MP4 H.264 y tres imágenes de reposo. En el manifiesto `media-manifest`, completa `landscape` y `portrait` con las nuevas imágenes y dos entradas de `clips` por orientación. Cada entrada necesita `url`, `expectedFrames` con el recuento real y `dropFrames` con los índices que deban descartarse. Usa una lista vacía si ya eliminaste duplicados. El reproductor mezcla doce cuadros en el empalme. Revisa el resultado antes de activar `approved` en la versión pública. Las imágenes fijas se conservan para movimiento reducido.
