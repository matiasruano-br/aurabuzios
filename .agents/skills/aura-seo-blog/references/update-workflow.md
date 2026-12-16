# Actualizar un artículo existente

Actualizar suele rendir más que publicar: el artículo ya tiene historia, enlaces y confianza.
`audit.mjs` marca los candidatos; esta es la forma de ejecutarlo sin romper nada.

## Cuándo actualizar

| Señal (la detecta `audit.mjs`) | Acción |
|---|---|
| Publicado hace ≥ 12 meses | Revisión completa de datos y precios |
| Precios sin año | Fechar y actualizar |
| < 900 palabras | Expandir con secciones reales (no relleno) |
| < 3 H2 | Reestructurar |
| Sin enlaces internos | Agregar 2 hacia posts del mismo clúster |
| Enlaces internos rotos | Corregir el slug |
| Dos posts con títulos parecidos | Fusionar o diferenciar el ángulo |
| Cambió algo del mundo (horario, tarifa, nombre) | Parche puntual + `updated` |

## Procedimiento

### 1 · Traer el artículo a fuente editable

Los artículos viejos viven **sólo** en `blog/assets/articulo.js` (no tienen JSON en
`seo/posts/`). Para actualizarlos, creá el JSON con el contenido actual:

```powershell
# leé el bloque del post en articulo.js y volcalo a seo/posts/<slug>.json
# con es/pt/en, img, imgAlt, date y status: "published"
```

Si el post ya tiene JSON en `seo/posts/`, editá ese archivo y salteá este paso.

### 2 · Re-investigar lo que envejece

Con WebSearch/WebFetch, chequeá sólo lo perecedero:

- precios y tarifas (con año),
- horarios y días de cierre,
- nombres de lugares y operadores,
- disponibilidad de servicios (un parador que ya no existe),
- eventos y temporadas.

Actualizá `sources[]` con las consultas nuevas (no borres las viejas: si un dato cambió,
la fuente anterior explica por qué).

### 3 · Mejorar, no inflar

Antes de agregar palabras, mirá el brief: `research.mjs` de la SERP actual. Si la competencia
creció, asumí que el artículo quedó corto, pero agregá **secciones que faltaban**, no párrafos
de relleno. Candidatos típicos: preguntas frecuentes, tabla comparativa, cómo llegar, qué llevar.

### 4 · Marcar la actualización

```jsonc
"date": "2026-10-29",       // no cambia: es la publicación original
"updated": "2026-02-10"     // fecha de esta revisión
```

El build escribe `article:modified_time` y el JSON-LD `dateModified` con ese valor. Es la
señal que Google usa para decidir si el contenido está fresco.

Si el cambio fue grande (reescritura o 30 % más de contenido), dejá constancia en el chat del
proyecto o en el commit; no inventes un campo de changelog en el JSON (el esquema no lo tiene).

### 5 · Reconstruir y verificar

```powershell
node .agents/skills/aura-seo-blog/scripts/validate.mjs <slug>
node .agents/skills/aura-seo-blog/scripts/build.mjs <slug>
node .agents/skills/aura-seo-blog/scripts/audit.mjs
```

El build es idempotente: reemplaza la entrada de `POSTS`, la tarjeta del índice y la página,
sin duplicar. Los índices `data-post` no se desordenan porque el post ya existía.

### 6 · Enlazarlo desde el resto

Una actualización sin enlaces nuevos desaprovecha el impulso. Agregá el enlace en el post
pilar del clúster y en el artículo hermano más fuerte.

## Cuándo reescribir en vez de actualizar

- El artículo compite consigo mismo (canibalización) → fusioná dos en uno y redirigí el slug
  viejo (en GitHub Pages no hay redirects de servidor: dejá una página con `<meta http-equiv="refresh">`
  y `rel="canonical"` al nuevo).
- El ángulo ya no corresponde a la intención dominante de la SERP.
- Está posicionando mal por sobreoptimización: reescribir el título y los H2 suele bastar.

## Qué no tocar al actualizar

- El `slug`: cambiarlo rompe enlaces internos y pierde historial. Si es imprescindible, dejá
  el redirect.
- La `date` original.
- La estructura de `blog/index.html` a mano: la tarjeta la reescribe el build.
