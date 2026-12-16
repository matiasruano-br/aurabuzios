# SEO técnico del sitio

El sitio es HTML estático servido por GitHub Pages (`deploy-pages.yml` publica la raíz del
repo en cada push a `main`). No hay backend, no hay build de JS: lo que está en el repo es lo
que ve Google.

## Lo primero: el dominio

`seo/site.config.json` → `"baseUrl"`. Hoy es `https://matiasruano-br.github.io/aurabuzios`, la URL
real de GitHub Pages. **Todo** el SEO absoluto depende de este valor: canonical, `og:url`, sitemap,
robots y el JSON-LD.

Si algún día se configura un dominio propio:

1. Editá `baseUrl` con el dominio nuevo.
2. `node .agents/skills/aura-seo-blog/scripts/sitemap.mjs` para regenerar sitemap/robots.
3. Reconstruí las páginas de los posts que ya existían (`build.mjs all`) para refrescar canonicals.
4. Las páginas viejas tienen la URL escrita a mano en el HTML: reemplazá
   `matiasruano-br.github.io/aurabuzios` en `blog/**/index.html`, `blog/index.html`, `index.html` y `404.html`.

## Qué genera el build en cada artículo

| Elemento | Valor |
|---|---|
| `<title>` | Título del post + `\| Aura Búzios` si entra en 60 caracteres |
| `meta description` | `metaDescription` del JSON (110–158) |
| `canonical` | `{baseUrl}/blog/{slug}/` |
| `og:*` / `twitter:*` | título, descripción, imagen hero, `article:published_time`, `article:modified_time` |
| `robots` | `index, follow, max-image-preview:large` |
| JSON-LD | `Article` + `BreadcrumbList` + `FAQPage` (si hay `faq[]`) |
| Contenido | HTML estático dentro de `#content` (no depende de JS para indexarse) |

El JS del blog re-renderiza lo mismo al cargar: sirve para el cambio de idioma, no para el
indexado. Por eso el estático importa.

## Hreflang: limitación conocida

Las tres versiones (ES/PT/EN) viven en la **misma URL** y se cambian por JavaScript. Para
Google hay una sola página con `lang="es"` y contenido en español. Consecuencias:

- Google indexa la versión ES. El PT no compite en `google.com.br` como página propia.
- **No agregues `hreflang`** apuntando a URLs que no existen: es peor que no tenerlo.

Si en algún momento el PT pasa a ser prioridad comercial, el siguiente paso es publicar
`/pt/blog/<slug>/` con contenido estático en portugués y ahí sí declarar:

```html
<link rel="alternate" hreflang="es" href="https://dominio/blog/slug/">
<link rel="alternate" hreflang="pt-BR" href="https://dominio/pt/blog/slug/">
<link rel="alternate" hreflang="x-default" href="https://dominio/blog/slug/">
```

Hasta entonces, la versión PT sirve para el visitante, no para el ranking.

## Sitemap y robots

- `sitemap.xml` se regenera con `sitemap.mjs` (lo llama `build.mjs`). Incluye home, `/blog/` y
  cada post de `POSTS`, con `lastmod` = fecha del post.
- `robots.txt` bloquea `/admin/` y `/seo/` y declara el sitemap.
- En GitHub Pages: Search Console → *Sitemaps* → `sitemap.xml`. Repetir en Bing Webmaster Tools.

## Imágenes

- La hero se pide con `w=1600` en Unsplash (`?auto=format&fit=crop&w=1600&q=82`); el listado
  del blog usa `w=1200`. Mantené ese patrón.
- `width`/`height` explícitos en el `<img>` (evita CLS). El build los fija en 1600×900.
- `fetchpriority="high"` en la hero del artículo, `loading="lazy"` en el resto.
- Para fotos propias, guardá en `/assets/img/` y comprimí a ~150–250 KB (WebP si es posible).

## Admin y contenido privado

`/admin/` es un panel local que guarda posts en `localStorage` y nunca debe indexarse:
`robots.txt` ya lo bloquea. Si querés blindarlo, agregá en su `<head>`:

```html
<meta name="robots" content="noindex, nofollow">
```

## Rendimiento y Core Web Vitals

- Todo el CSS es estático y pequeño (`articulo.css` ~11 KB). No agregues frameworks.
- Inter se carga desde Google Fonts con `preconnect`; no agregues más pesos que 400/500/600.
- Las imágenes remote de Unsplash ya llegan con `auto=format`.
- No hay JS bloqueante: `articulo.js` va al final del body.

## 404

`404.html` existe en la raíz y GitHub Pages lo sirve automáticamente. Si agregás rutas nuevas,
mantené el enlace de vuelta al blog ahí.

## Checklist al cambiar algo estructural

```
[ ] baseUrl correcto en site.config.json
[ ] sitemap.mjs --check sin problemas
[ ] cada post con canonical absoluto y correcto
[ ] JSON-LD válido (search.google.com/test/rich-results)
[ ] robots.txt sin bloquear /blog/
[ ] imágenes con alt en ES y PT
[ ] 404 con enlaces útiles
[ ] sitemap enviado en Search Console y Bing
```
