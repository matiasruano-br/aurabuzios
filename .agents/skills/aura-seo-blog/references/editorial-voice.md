# Voz editorial

## Quién escribe

Aura Búzios conoce la península de primera mano: sabe a qué hora se llena Geribá, qué
parador sirve buen pescado y cuándo el viento arruina un paseo en barco. Escribe como un
anfitrión que sabe mucho y no necesita demostrarlo.

**Es**: una revista de viajes moderna. Cercana, visual, útil. Ni folleto turístico ni blog
de opinión. El lector tiene 20 minutos y quiere decidir.

**No es**: agencia de viajes (no vende humo ni usa mayúsculas publicitarias), Wikipedia
(no es neutro ni enciclopédico), guía Lonely Planet traducida (no es impersonal).

## Tono español (rioplatense)

- Voseo natural: "si venís con días contados", "elegí", "fijate", "quedate".
- Frases cortas. Una idea por párrafo. Punto.
- Primera persona del plural para lo que sabemos juntos ("recomendamos", "hicimos esta ruta"),
  nunca "nosotros, la empresa líder".
- Guiño local sin exotismo: nombrar el lugar real, no "el paraíso escondido".

## Tono portugués (brasileño)

- "Você", no "tu". Registro coloquial culto, de revista.
- Evitar el gerundio acumulado y las construcciones del español calcadas:
  "al final del día" → "no fim do dia", no "ao final do dia" en todos los casos.
- Los nombres propios no se traducen (Geribá, Orla Bardot, Ferradurinha).
- Unidades y moneda locales: "cerca de dez minutos", "R$ 80 por pessoa".

## Estructura de un artículo de Aura

1. **Apertura con escena o dato**, no con definición. Nunca "Búzios es una ciudad de Brasil
   que se encuentra en…".
2. **El lede** dice qué va a encontrar y por qué esta guía es distinta.
3. **Secciones H2** que responden, cada una, la duda real del lector.
4. **Al menos un `div.tip`** con el consejo de local. Es la firma de la casa:

```html
<div class="tip"><strong>Tip Aura:</strong> si dormís en el centro, salí apenas rompa el día. A esa hora el camino está vacío.</div>
```

5. **Cierre** con una frase que devuelva al viajero al paisaje o a la decisión práctica.
   No resuma lo que ya dijo.

## Ritmo visual

El CSS del blog da jerarquía con estos recursos — usalos con intención:

| Recurso | Cuándo |
|---|---|
| `<p>` | El 80 % del texto |
| `<h2>` | Una idea grande. 3–7 por artículo |
| `<h3>` | Subdivisión dentro de un H2 complejo |
| `<ul>` / `<ol>` | Enumerar sin jerarquía de importancia / pasos |
| `<blockquote>` | La frase que resume el espíritu del lugar (una por artículo) |
| `<div class="tip">` | El consejo local que no es obvio |
| `<table>` | Comparar (playas, precios, distancias) |
| `<strong>` | Dato clave, no énfasis decorativo |
| `<em>` | Matiz o nombre propio de lugar en cursiva |

No hay imágenes dentro del contenido: hay una sola hero (`img`) arriba de todo.

## Ejemplos

**Mal**: "Búzios es uno de los destinos turísticos más importantes de Brasil, famoso por sus
playas paradisíacas y su exquisita gastronomía. En este artículo descubrirás todo lo que
necesitas saber."

**Bien**: "Hay una hora en Geribá en la que la playa parece recién inventada. El sol todavía
está bajo, el mar se ve como una lámina inmóvil y la arena conserva las huellas de la noche."

**Mal**: "Es importante tener en cuenta que durante la temporada alta los precios pueden
variar significativamente."

**Bien**: "En enero, la misma hamaca cuesta el doble. Si podés moverte a abril, te ahorrás
eso y las playas te dejan respirar."

## Errores que descalifican un texto

- Adjetivos vacíos: "espectacular", "impresionante", "sin lugar a dudas", "joya oculta".
- Superlativos sin respaldo: "la mejor playa de Brasil".
- Repetir el lugar del H2 en la primera línea del párrafo ("En Geribá, Geribá tiene...").
- Cerrar cada sección con un resumen de lo dicho.
- Traducir literalmente el PT del ES (o viceversa): reescribí.
- Empezar tres párrafos seguidos con la misma estructura.
