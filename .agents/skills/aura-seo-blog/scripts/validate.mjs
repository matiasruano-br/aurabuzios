#!/usr/bin/env node
/**
 * validate.mjs — control de calidad SEO y editorial antes de publicar.
 *
 * Uso:
 *   node validate.mjs <slug|archivo.json|all> [--strict] [--json] [--quiet]
 *
 * Sale con código 1 si hay errores (con --strict, también con advertencias).
 */
import path from "node:path";
import {
  loadConfig, loadPost, postFiles, existingPosts, PATHS,
  wordCount, readingTime, density, occurrences, stripTags, auditHtml, headings, links,
  deaccent, parseArgs, c, rel,
} from "./lib.mjs";

// ojo: sin /i — "todo" y "todos" son palabras normales en español
const PLACEHOLDER = /(\bTODO\b|\bFIXME\b|lorem ipsum|Lorem ipsum|\[insertar|\[completar|\bplaceholder\b|XXX)/;

function check(list, severity, id, message, extra) {
  list.push({ severity, id, message, ...extra });
}

/* ------------------------------------------------------------ validaciones */

function validatePost(post, ctx) {
  const { config, knownSlugs, otherPosts } = ctx;
  const S = config.seo;
  const out = [];
  const lang = config.defaultLang;
  const copy = post[lang] || {};
  const content = copy.content || "";
  const words = wordCount(content);
  const kw = (post.keyword && (post.keyword[lang] || post.keyword.es)) || "";

  /* --- identidad --- */
  if (!post.slug) check(out, "error", "slug", "Falta `slug`.");
  else {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(post.slug)) check(out, "error", "slug", "El slug sólo admite minúsculas, números y guiones.");
    if (post.slug.length > S.slugs.maxChars) check(out, "warn", "slug", `Slug de ${post.slug.length} caracteres (máximo ${S.slugs.maxChars}).`);
    const parts = post.slug.split("-").length;
    if (parts > S.slugs.maxWords) check(out, "warn", "slug", `Slug de ${parts} palabras (máximo ${S.slugs.maxWords}).`);
    if (knownSlugs.has(post.slug) && !ctx.replacing) {
      check(out, "error", "slug", `Ya existe un post publicado con el slug "${post.slug}".`);
    }
  }

  if (!post.category) check(out, "error", "categoria", "Falta `category`.");
  else if (!config.categories[post.category]) {
    check(out, "error", "categoria", `La categoría "${post.category}" no existe. Válidas: ${Object.keys(config.categories).join(", ")}.`);
  }

  if (!post.date || !/^\d{4}-\d{2}-\d{2}$/.test(post.date)) check(out, "error", "fecha", "`date` debe tener formato YYYY-MM-DD.");
  if (post.updated && !/^\d{4}-\d{2}-\d{2}$/.test(post.updated)) check(out, "error", "fecha", "`updated` debe tener formato YYYY-MM-DD.");
  if (post.date && post.updated && post.updated < post.date) check(out, "error", "fecha", "`updated` es anterior a `date`.");

  /* --- idiomas --- */
  for (const l of config.requiredLangs) {
    if (!post[l]) check(out, "error", "idioma", `Falta el bloque de idioma "${l}".`);
    else {
      for (const f of ["title", "lede", "content"]) {
        if (!post[l][f]) check(out, "error", "idioma", `Falta \`${l}.${f}\`.`);
      }
    }
  }

  /* --- keyword --- */
  if (!kw) check(out, "warn", "keyword", "No hay keyword principal declarada (`keyword.es`).");
  if (kw && !deaccent(stripTags(content)).slice(0, 700).includes(deaccent(kw))) {
    check(out, "warn", "keyword", `La keyword "${kw}" no aparece en los primeros ~100 palabras.`);
  }
  if (kw && words > 200) {
    const d = density(content, kw);
    if (d < S.keywordDensity.min) check(out, "warn", "keyword", `Densidad de "${kw}": ${d.toFixed(2)}% (mínimo recomendado ${S.keywordDensity.min}%).`);
    if (d > S.keywordDensity.max) check(out, "error", "keyword", `Densidad de "${kw}": ${d.toFixed(2)}% — sobreoptimización (máximo ${S.keywordDensity.max}%).`);
  }

  /* --- título y meta --- */
  const titles = {};
  for (const l of Object.keys(config.locales)) {
    const block = post[l];
    if (!block) continue;
    const t = block.title || "";
    titles[l] = t;
    if (t.length < S.titleMin) check(out, "warn", "title", `(${l}) Título corto: ${t.length} caracteres (mínimo ${S.titleMin}).`);
    if (t.length > S.titleMax) check(out, "error", "title", `(${l}) Título de ${t.length} caracteres — Google corta pasando ${S.titleMax}.`);
    if (t && t === t.toUpperCase() && t.length > 12) check(out, "warn", "title", `(${l}) Título en mayúsculas.`);

    const desc = block.metaDescription || block.lede || "";
    if (!block.metaDescription) check(out, "warn", "description", `(${l}) Sin \`metaDescription\`: se usará el lede.`);
    if (desc.length < S.descriptionMin) check(out, "warn", "description", `(${l}) Meta description corta: ${desc.length} caracteres.`);
    if (desc.length > S.descriptionMax) check(out, "error", "description", `(${l}) Meta description de ${desc.length} caracteres (máximo ${S.descriptionMax}).`);

    const lede = block.lede || "";
    if (lede.length < 90) check(out, "warn", "lede", `(${l}) Lede corto: ${lede.length} caracteres.`);
    if (lede.length > 260) check(out, "warn", "lede", `(${l}) Lede largo: ${lede.length} caracteres.`);
    if (PLACEHOLDER.test(`${t} ${desc} ${lede}`)) check(out, "error", "placeholder", `(${l}) Texto de relleno o marcador pendiente.`);
  }
  const titleValues = Object.entries(titles).filter(([, v]) => v);
  for (let i = 0; i < titleValues.length; i++) {
    for (let j = i + 1; j < titleValues.length; j++) {
      if (deaccent(titleValues[i][1]) === deaccent(titleValues[j][1])) {
        check(out, "warn", "title", `Los títulos ${titleValues[i][0]} y ${titleValues[j][0]} son idénticos: traducí, no copies.`);
      }
    }
  }
  for (const other of otherPosts) {
    if (other.slug === post.slug) continue;
    for (const l of Object.keys(config.locales)) {
      const t = titles[l];
      if (t && other.title[l] && deaccent(t) === deaccent(other.title[l])) {
        check(out, "error", "title", `Título duplicado con el post "${other.slug}" (${l}).`);
      }
    }
  }

  /* --- cuerpo --- */
  if (!content) check(out, "error", "content", "Contenido vacío.");
  else {
    if (words < config.blog.minWords) check(out, "error", "content", `Extensión insuficiente: ${words} palabras (mínimo ${config.blog.minWords}).`);
    else if (words < config.blog.targetWords) check(out, "warn", "content", `${words} palabras: por debajo del objetivo (${config.blog.targetWords}).`);
    if (words > config.blog.maxWords) check(out, "warn", "content", `${words} palabras: revisá si todo aporta (máximo sugerido ${config.blog.maxWords}).`);
    if (words && post.docWords && Math.abs(post.docWords - words) > 30) {
      check(out, "warn", "content", `\`docWords\` declarado (${post.docWords}) no coincide con el contenido (${words}).`);
    }

    const h = headings(content);
    const h2 = h.filter((x) => x.level === 2);
    if (h2.length < 3) check(out, "error", "estructura", `Sólo ${h2.length} H2: se necesitan al menos 3 para una estructura escaneable.`);
    if (h2.length > 14) check(out, "warn", "estructura", `${h2.length} H2: demasiadas secciones, unificá las que se solapan.`);
    if (/<h1[\s>]/i.test(content)) check(out, "error", "estructura", "Hay un <h1> dentro del contenido: el H1 lo pone la plantilla.");
    const dupes = h2.map((x) => deaccent(x.text)).filter((v, i, a) => a.indexOf(v) !== i);
    if (dupes.length) check(out, "warn", "estructura", `H2 repetidos: ${[...new Set(dupes)].join(" / ")}.`);
    const longH = h2.filter((x) => x.text.length > 72);
    if (longH.length) check(out, "warn", "estructura", `H2 demasiado largos (>72 caracteres): ${longH.length}.`);
    const tailing = h2.filter((x) => /[.:;]$/.test(x.text));
    if (tailing.length) check(out, "warn", "estructura", `H2 que terminan en punto: mejor sin puntuación final (${tailing.length}).`);

    const htmlIssues = auditHtml(content);
    htmlIssues.forEach((issue) => check(out, "error", "html", issue));

    if (!/<ul|<ol/i.test(content)) check(out, "warn", "estructura", "Sin listas: una lista (qué llevar, mejores playas) mejora la lectura.");
    if (!/<blockquote|<div class="tip"/i.test(content)) check(out, "warn", "estructura", "Sin cita ni bloque «Tip Aura»: es parte de la voz del blog.");

    const internal = (post.internalLinks || []).slice();
    const inHtml = links(content).filter((h) => /^\/blog\/|^\.\.?\//.test(h) || !/^https?:/.test(h));
    if (internal.length < S.internalLinksMin) {
      check(out, internal.length ? "warn" : "error", "enlaces", `${internal.length} enlace(s) interno(s) declarados (mínimo ${S.internalLinksMin}).`);
    }
    for (const slug of internal) {
      const exists = ctx.siteSlugs.has(slug) || ctx.postFilesSlugs.has(slug);
      if (!exists) check(out, "error", "enlaces", `Enlace interno a "${slug}", que no existe en el blog.`);
      if (slug === post.slug) check(out, "error", "enlaces", "El post se enlaza a sí mismo.");
    }
    if (!inHtml.length && internal.length) {
      check(out, "warn", "enlaces", "Los enlaces internos están declarados pero no aparecen en el HTML del contenido.");
    }
  }

  /* --- imagen --- */
  if (!post.img) check(out, "error", "imagen", "Falta la imagen principal (`img`).");
  else if (!/^https?:\/\/|^\/|^\.\.?\//.test(post.img)) check(out, "error", "imagen", "`img` debe ser una URL o una ruta válida.");
  for (const l of config.requiredLangs) {
    const alt = post.imgAlt && post.imgAlt[l];
    if (!alt) check(out, "error", "imagen", `Falta \`imgAlt.${l}\`.`);
    else if (alt.length < 25) check(out, "warn", "imagen", `Alt (${l}) muy corto: ${alt.length} caracteres.`);
    else if (alt.length > 140) check(out, "warn", "imagen", `Alt (${l}) muy largo: ${alt.length} caracteres.`);
    else if (/^(imagen|foto|image|photo)\b/i.test(alt)) check(out, "warn", "imagen", `Alt (${l}) empieza con una palabra genérica.`);
  }

  /* --- FAQ --- */
  const faq = copy.faq || [];
  if (faq.length < S.faq.min) check(out, "warn", "faq", `${faq.length} preguntas frecuentes (mínimo ${S.faq.min}).`);
  if (faq.length > S.faq.max) check(out, "warn", "faq", `${faq.length} preguntas frecuentes (máximo ${S.faq.max}).`);
  faq.forEach((item, i) => {
    if (!item.q || !item.a) check(out, "error", "faq", `FAQ #${i + 1} incompleta (necesita q y a).`);
    else {
      const n = wordCount(item.a);
      if (n < 25) check(out, "warn", "faq", `FAQ #${i + 1}: respuesta de ${n} palabras, mejor 40–60.`);
      if (n > 90) check(out, "warn", "faq", `FAQ #${i + 1}: respuesta de ${n} palabras, mejor 40–60.`);
      if (!item.q.trim().endsWith("?")) check(out, "warn", "faq", `FAQ #${i + 1}: la pregunta no termina en "?".`);
    }
  });
  if (!faq.length && copy.content && !/<\/h2>[\s\S]*<h2>Preguntas frecuentes/i.test(copy.content)) {
    check(out, "warn", "faq", "Sin sección de preguntas frecuentes: perdés el resultado enriquecido de Google.");
  }

  /* --- fuentes --- */
  const sources = post.sources || [];
  if (sources.length < S.sourcesMin) check(out, "error", "fuentes", `${sources.length} fuente(s) verificable(s) (mínimo ${S.sourcesMin}).`);
  sources.forEach((s, i) => {
    if (!s.url || !/^https?:\/\//.test(s.url)) check(out, "error", "fuentes", `Fuente #${i + 1} sin URL válida.`);
    if (!s.title) check(out, "warn", "fuentes", `Fuente #${i + 1} sin título.`);
    if (!s.accessed) check(out, "warn", "fuentes", `Fuente #${i + 1} sin fecha de consulta.`);
  });

  /* --- paridad entre idiomas --- */
  const baseWords = wordCount((post[config.defaultLang] || {}).content || "");
  for (const l of Object.keys(config.locales)) {
    if (!post[l] || l === config.defaultLang) continue;
    const w = wordCount(post[l].content || "");
    if (baseWords && w < baseWords * 0.7) {
      check(out, "warn", "idioma", `(${l}) ${w} palabras frente a ${baseWords} en ${config.defaultLang}: traducción incompleta.`);
    }
  }

  return { out, words, readMins: readingTime(content, config.blog.wordsPerMinute), kw, kwCount: kw ? occurrences(content, kw) : 0 };
}

/* ---------------------------------------------------------------- scoring */

function score(results) {
  const weights = { error: 12, warn: 3 };
  const penalty = results.reduce((acc, r) => acc + weights[r.severity], 0);
  return Math.max(0, Math.min(100, 100 - penalty));
}

/* ------------------------------------------------------------------- main */

async function main() {
  const args = parseArgs();
  const target = args._[0] || "all";
  const config = await loadConfig();

  const site = await existingPosts();
  const ctxBase = {
    config,
    knownSlugs: new Set(site.map((p) => p.slug)),
    siteSlugs: new Set(site.map((p) => p.slug)),
    otherPosts: site,
  };

  const files = target === "all"
    ? await postFiles()
    : [target.endsWith(".json") ? path.resolve(target) : path.join(PATHS.postsDir, `${target}.json`)];
  if (!files.length) {
    console.error(c.yellow("No hay posts en seo/posts/ todavía."));
    process.exit(0);
  }

  const allSlugs = new Set(site.map((p) => p.slug));
  for (const file of files) {
    try {
      const data = JSON.parse(await (await import("node:fs/promises")).readFile(file, "utf8"));
      if (data.slug) allSlugs.add(data.slug);
    } catch {
      /* se reporta abajo */
    }
  }

  const results = [];
  let total = 0;
  let errors = 0;
  let warnings = 0;

  for (const file of files) {
    total++;
    let post;
    try {
      const { readFile } = await import("node:fs/promises");
      const raw = await readFile(file, "utf8");
      post = JSON.parse(raw);
      post.__file = file;
    } catch (error) {
      console.log(c.red(`✗ ${rel(String(file))}: ${error.message}`));
      errors++;
      continue;
    }

    const ctx = {
      ...ctxBase,
      postFilesSlugs: allSlugs,
      replacing: site.some((p) => p.slug === post.slug),
    };

    const { out, words, readMins, kw, kwCount } = validatePost(post, ctx);
    const s = score(out);
    errors += out.filter((r) => r.severity === "error").length;
    warnings += out.filter((r) => r.severity === "warn").length;

    results.push({ slug: post.slug, words, readMins, kw, kwCount, score: s, checks: out });

    if (args.json) continue;

    const mark = out.some((r) => r.severity === "error") ? c.red("✗") : out.length ? c.yellow("!") : c.green("✓");
    console.log("");
    console.log(`${mark} ${c.bold(post.slug || rel(String(file)))}  ${c.dim(`${words} palabras · ${readMins} min · ${kw || "sin keyword"} ×${kwCount}`)}  ${c.cyan(`SEO ${s}/100`)}`);
    for (const r of out) {
      const icon = r.severity === "error" ? c.red("  ✗") : c.yellow("  !");
      console.log(`${icon} ${r.message}`);
    }
  }

  if (args.json) {
    console.log(JSON.stringify({ posts: results, summary: { total, errors, warnings } }, null, 2));
  } else if (total > 1) {
    const avg = Math.round(results.reduce((a, r) => a + r.score, 0) / results.length);
    console.log("");
    console.log(c.bold(`Resumen: ${total} post(s) · ${c.red(`${errors} error(es)`)} · ${c.yellow(`${warnings} advertencia(s)`)} · SEO medio ${avg}/100`));
  }

  const fail = errors > 0 || (args.strict && warnings > 0);
  process.exit(fail ? 1 : 0);
}

main().catch((error) => {
  console.error(c.red(`Error: ${error.message}`));
  process.exit(1);
});
