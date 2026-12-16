# Esquema de un post (`seo/posts/<slug>.json`)

Un archivo JSON por artículo. Es la fuente de verdad: `build.mjs` lo convierte en la página,
la entrada de `POSTS` y la tarjeta del índice. La plantilla vacía está en
`.agents/skills/aura-seo-blog/assets/post-template.json`.

```jsonc
{
  "slug": "que-hacer-en-buzios-en-3-dias",   // minúsculas, guiones, ≤ 6 palabras. Es la URL.
  "category": "paseos",                       // clave de seo/site.config.json → categories
  "date": "2026-02-10",                       // publicación (YYYY-MM-DD)
  "updated": "2026-02-10",                    // última revisión seria (opcional)
  "status": "draft",                          // draft | published
  "intent": "informational",                  // informational | commercial | transactional | navigational
  "keyword": {                                // keyword principal por idioma
    "es": "qué hacer en búzios",
    "pt": "o que fazer em búzios"
  },
  "img": "https://…",                         // hero 16:9, ≥1200px de ancho
  "imgAlt": { "es": "…", "pt": "…", "en": "…" },
  "internalLinks": ["geriba-al-amanecer", "el-buggy-perfecto"],
  "sources": [
    {
      "title": "Prefeitura de Armação dos Búzios — Turismo",
      "url": "https://buzios.rj.gov.br/",
      "accessed": "2026-02-01",
      "claim": "Qué dato respalda esta fuente"
    }
  ],
  "es": {
    "title": "…",                 // 30–60 caracteres
    "metaDescription": "…",       // 110–158
    "lede": "…",                  // 120–220
    "caption": "…",               // pie de la foto hero (opcional, recomendado)
    "content": "<p>…</p>",        // HTML permitido: p h2 h3 ul ol li strong em a blockquote div.tip table
    "faq": [{ "q": "¿…?", "a": "…" }]   // 3–6, respuestas de 40–60 palabras
  },
  "pt": { "…": "mismos campos que es" },
  "en": { "…": "opcional" }
}
```

## Reglas que aplica `validate.mjs`

| Campo | Regla | Severidad |
|---|---|---|
| `slug` | `^[a-z0-9]+(-[a-z0-9]+)*$`, sin duplicados con posts publicados | error |
| `category` | debe existir en la config | error |
| `date` / `updated` | `YYYY-MM-DD`, `updated ≥ date` | error |
| `es`, `pt` | presentes y completos (`title`, `lede`, `content`) | error |
| `title` | 30–60 caracteres, único entre posts | error si >60 |
| `metaDescription` | 110–158 caracteres | error si >158 |
| `content` | ≥ 900 palabras, ≥ 3 H2, sin H1, HTML permitido y balanceado | error |
| densidad keyword | 0,35 %–2,8 % | error si >2,8 % |
| `internalLinks` | ≥ 2 y que existan | error |
| enlaces externos | `rel="noopener"` | error |
| `img` + `imgAlt` | presentes en es y pt, alt 25–140 | error / warn |
| `faq` | 3–6, respuestas 25–90 palabras, preguntas con `?` | warn |
| `sources` | ≥ 3 con URL y `accessed` | error |
| paridad de idiomas | PT ≥ 70 % de las palabras del ES | warn |
| marcadores | sin `TODO`, `[completar]`, `lorem ipsum` | error |

## HTML permitido en `content`

Etiquetas: `p h2 h3 h4 ul ol li strong em b i a blockquote div.br figure figcaption span table thead tbody tr th td`.

- `a`: interno `../<slug>/` o absoluto `/blog/<slug>/`; externo con `rel="noopener"`.
- `div` sólo con `class="tip"`. El CSS del blog no tiene otros estilos de bloque.
- No `<img>` dentro del contenido: la única imagen es la hero.

## Ejemplo mínimo válido

Ver `seo/posts/` cuando haya artículos reales, o
`.agents/skills/aura-seo-blog/assets/post-template.json` para arrancar.
