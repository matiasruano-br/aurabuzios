# SEO playbook — on-page

Los umbrales de este documento están codificados en `scripts/validate.mjs` y en
`seo/site.config.json`. Si cambiás la config, el validador cambia con vos.

## Intención antes que keyword

| Intención | Query tipo | Qué espera el lector | Formato |
|---|---|---|---|
| Informacional | "qué hacer en búzios" | Inspiración + opciones | Guía con secciones |
| Informacional profunda | "geribá con niños", "se puede ir sin auto" | Respuesta a una duda concreta | Guía corta + FAQ |
| Comercial | "mejores playas de búzios", "dónde comer" | Comparar y elegir | Lista con criterios |
| Transaccional | "paseo en barco búzios precio" | Reservar | Guía + datos de reserva + CTA |
| Navegacional | "aura búzios" | Llegar a la marca | Home |

Un artículo = una intención = una keyword principal. Si ves dos intenciones, son dos artículos.

## Título

- 30–60 caracteres (el validador corta en 60; Google trunca cerca de 580 px).
- Keyword al principio, sin sonar a robot: `"Playa de Geribá: guía completa para tu primera visita"`.
- Sin `| Aura Búzios` en el JSON: el build lo agrega sólo si entra.
- Sin clickbait vacío ("¡No vas a creer!"). Sí se admite promesa concreta ("sin equivocarte", "sin apuro", "paso a paso").

## Meta description

- 110–158 caracteres.
- Contiene la keyword y **una razón para hacer clic** (dato, beneficio, diferenciador).
- No es el lede copiado tal cual: el lede abre el artículo, la description vende el clic.

## Lede (primer párrafo, bajo el H1)

- 120–220 caracteres, 2–3 líneas.
- Dice qué va a encontrar el lector y por qué esta guía es distinta.
- La keyword aparece acá o en la primera línea del cuerpo. Nunca en las dos de forma forzada.

## Cuerpo

- **≥ 900 palabras** (mínimo duro), objetivo **1.400**, techo sugerido 3.200.
- **≥ 3 H2**; uno idealmente con pregunta o número. H3 sólo si ordena un H2 complejo.
- **Nada de H1** en el contenido: el H1 lo pone la plantilla con el título.
- Párrafos de 2–4 líneas. Listas para enumerar; tablas para comparar; `blockquote` para la
  frase que resume la idea; `div.tip` para el consejo local.
- Densidad de la keyword: **0,35 % – 2,8 %**. Por encima, el validador lo marca como error.
- Sin muletillas de relleno: "en el mundo actual", "sin lugar a dudas", "es importante destacar".
  Si borrás la frase y no se pierde nada, sobra.
- **Datos con año**: precios "en 2026", temporadas "de diciembre a marzo".

## Enlaces

- **≥ 2 internos** por artículo, a posts que existan (el validador verifica el slug).
- Los internos van en el cuerpo con ancla descriptiva, no "clic aquí":
  `<a href="../geriba-al-amanecer/">cómo es Geribá al amanecer</a>`.
- Externos: sólo a fuentes que respaldan un dato. Siempre `rel="noopener"` (el validador lo exige).
- No enlaces a competidores turísticos por link building: sí a fuentes oficiales.

## Imágenes

- `img` obligatoria, horizontal 16:9, ≥ 1200 px de ancho.
- `imgAlt` distinto por idioma, 25–140 caracteres, descriptivo y con el lugar.
  Bien: "Playa de Geribá con arena blanca y agua turquesa al amanecer, Búzios".
  Mal: "foto", "playa", "imagen del post".
- `caption`: opcional pero recomendada — refuerza el contexto y da ritmo visual.

## FAQ (lo que más rápido mueve la aguja)

- 3–6 preguntas, respuestas de **40–60 palabras** (el validador marca fuera de 25–90).
- Preguntas reales: las de la SERP ("la gente también pregunta") + las del brief.
- La primera respuesta puede ganar el featured snippet: empezala con la respuesta directa,
  después el contexto.
- El build genera `FAQPage` schema automáticamente con estas preguntas.

## E-E-A-T para turismo

- **Experiencia**: "cuando la marea sube, el extremo derecho desaparece" vale más que
  cualquier descripción genérica. Si hay conocimiento local, va.
- **Autoridad**: citá prefeitura, ICMBio, INMET, operadores oficiales.
- **Confiabilidad**: fechá los datos, admití lo que cambia ("los precios varían; confirmá al reservar").
- **Transparencia**: si algo es opinión, decilo ("nuestro favorito para…").

## Qué NO hacer

- Rellenar hasta llegar a las palabras: un artículo de 900 palabras densas gana a uno de
  2.000 con tres párrafos de humo.
- Repetir el H2 en distintos artículos (canibalización — lo detecta `audit.mjs`).
- Copiar estructura y frases de un competidor. Se nota y no posiciona.
- Inventar precios, horarios o nombres. Un dato falso en turismo cuesta reseñas y confianza.
- Escribir el PT como traducción literal del ES: adaptá ("playa" → "praia", pero también
  cambian las referencias culturales y el tono).

## Vista rápida antes de validar

```
[ ] título 30-60 con keyword
[ ] meta description 110-158 con beneficio
[ ] lede 120-220
[ ] ≥900 palabras, ≥3 H2, sin H1
[ ] keyword en título + primer párrafo + un H2
[ ] ≥2 enlaces internos que existen, con ancla descriptiva
[ ] 3-6 FAQ de 40-60 palabras
[ ] imgAlt en cada idioma
[ ] ≥3 fuentes con URL y fecha
[ ] ES y PT completos (PT ≥70% de la extensión del ES)
```
