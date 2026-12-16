# seo/ — sistema editorial de Aura Búzios

Esta carpeta es la fuente de verdad del contenido del blog. La skill que la opera vive en
`.agents/skills/aura-seo-blog/` (enlazada en `.claude/skills/`).

## Instalación en un clon nuevo

`.claude/` está en `.gitignore`, así que la skill se versiona en `.agents/` y hay que enlazarla
una vez por máquina para que Claude Code la cargue:

```powershell
# Windows (junction, no requiere permisos de administrador)
node -e "require('fs').symlinkSync('.agents/skills/aura-seo-blog','.claude/skills/aura-seo-blog','junction')"
```

```bash
# macOS / Linux
ln -s ../../.agents/skills/aura-seo-blog .claude/skills/aura-seo-blog
```

| Archivo / carpeta | Qué hay |
|---|---|
| `site.config.json` | Dominio, idiomas, categorías y umbrales SEO. **Configurá `baseUrl`.** |
| `queue.json` | Backlog editorial: ideas, keyword, intención, prioridad y estado. |
| `posts/*.json` | Un artículo por archivo. El esquema está en `posts/_ESQUEMA.md`. |
| `briefs/` | Investigación de la SERP de cada artículo (la genera `research.mjs`). |
| `reports/` | Auditorías fechadas (las genera `audit.mjs`). |

## Comandos

```powershell
node .agents/skills/aura-seo-blog/scripts/queue.mjs next
node .agents/skills/aura-seo-blog/scripts/research.mjs --slug mi-slug --keyword "mi keyword" --url https://competidor
node .agents/skills/aura-seo-blog/scripts/validate.mjs mi-slug
node .agents/skills/aura-seo-blog/scripts/build.mjs mi-slug
node .agents/skills/aura-seo-blog/scripts/audit.mjs
node .agents/skills/aura-seo-blog/scripts/sitemap.mjs --check
```

## Flujo de un artículo

1. `queue.mjs next` → tema.
2. Investigar (WebSearch + WebFetch) → `research.mjs` → `briefs/mi-slug.md`.
3. Escribir `posts/mi-slug.json` (ES + PT, mínimo).
4. `validate.mjs` hasta 0 errores.
5. `build.mjs` → página, entrada en `POSTS`, tarjeta en el índice, sitemap.
6. `status: "published"` y commit.

El build es idempotente: correrlo dos veces no duplica nada.
