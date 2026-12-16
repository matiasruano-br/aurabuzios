#!/usr/bin/env node
/**
 * research.mjs — analiza la competencia y arma el brief de un artículo.
 *
 * La descubierta de URLs la hace Claude con WebSearch (resultados reales de
 * Google). Este script toma esas URLs y las desarma: intención, estructura,
 * extensión, temas cubiertos, temas que faltan, FAQ y huecos para superarlas.
 *
 * Uso:
 *   node research.mjs --slug que-hacer-en-buzios-3-dias \
 *        --url https://a.com/x --url https://b.com/y \
 *        [--keyword "qué hacer en búzios"] [--lang es] [--topic "Armação dos Búzios"]
 *
 *   node research.mjs --query "que hacer en buzios" --slug que-hacer   (descubierta best-effort)
 */
import { writeJson, writeText, parseArgs, PATHS, c, rel, stripTags, wordCount, headings, topPhrases, slugify, loadConfig } from "./lib.mjs";
import path from "node:path";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

/* ----------------------------------------------------------------- fetch */

async function get(url, { timeout = 15000, accept = "text/html" } = {}) {
  const res = await fetch(url, {
    headers: { "user-agent": UA, accept, "accept-language": "es-ES,es;q=0.9,pt;q=0.8,en;q=0.7" },
    redirect: "follow",
    signal: AbortSignal.timeout(timeout),
  });
  const text = await res.text();
  return { status: res.status, url: res.url, text };
}

function meta(html, name) {
  const patterns = [
    new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]+content=["']([^"']*)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:name|property)=["']${name}["']`, "i"),
  ];
  for (const re of patterns) {
    const m = re.exec(html);
    if (m) return m[1].trim();
  }
  return null;
}

function jsonLd(html) {
  const out = [];
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1].trim());
      if (Array.isArray(parsed)) out.push(...parsed);
      else if (parsed["@graph"]) out.push(...parsed["@graph"]);
      else out.push(parsed);
    } catch {
      /* JSON-LD roto: lo ignoramos */
    }
  }
  return out;
}

function jsonLdTypes(blocks) {
  const types = new Set();
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    const t = node["@type"];
    if (Array.isArray(t)) t.forEach((x) => types.add(x));
    else if (t) types.add(t);
    Object.values(node).forEach((v) => (Array.isArray(v) ? v.forEach(walk) : walk(v)));
  };
  blocks.forEach(walk);
  return [...types];
}

function title(html) {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return m ? stripTags(m[1]) : null;
}

function mainText(html) {
  const body = html
    .replace(/<(script|style|noscript|svg|nav|footer|header|form)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const article = /<article[\s\S]*?<\/article>/i.exec(body);
  return stripTags(article ? article[0] : body);
}

function faqQuestions(html) {
  const questions = new Set();
  for (const h of headings(html)) {
    if (h.text.endsWith("?") && h.text.length < 140) questions.add(h.text);
  }
  for (const block of jsonLd(html)) {
    if (!/FAQPage/i.test(JSON.stringify(block["@type"] || ""))) continue;
    for (const item of block.mainEntity || []) {
      const q = item?.name;
      if (q) questions.add(q);
    }
  }
  return [...questions].slice(0, 20);
}

/* ------------------------------------------------------------ descubierta */

function decodeBingUrl(href) {
  if (!href.includes("bing.com/ck/a")) return href;
  const m = /[?&]u=a1([^&]+)/.exec(href);
  if (!m) return href;
  try {
    return Buffer.from(m[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
  } catch {
    return href;
  }
}

async function discover(query) {
  const urls = new Set();
  try {
    const { text } = await get(`https://www.bing.com/search?q=${encodeURIComponent(query)}&count=20&setlang=es`);
    for (const m of text.matchAll(/<li[^>]+class="[^"]*b_algo[^"]*"[\s\S]{0,2000}?<h2[^>]*>\s*<a[^>]+href="([^"]+)"/g)) {
      const url = decodeBingUrl(m[1].replace(/&amp;/g, "&"));
      if (/^https?:/.test(url) && !/bing\.com\//.test(url)) urls.add(url);
    }
  } catch {
    /* buscador no disponible */
  }
  if (urls.size < 3) {
    try {
      const { text } = await get(`https://www.mojeek.com/search?q=${encodeURIComponent(query)}`);
      for (const m of text.matchAll(/<a[^>]+class="[^"]*(?:ob|title)[^"]*"[^>]*href="([^"]+)"/g)) {
        if (/^https?:/.test(m[1]) && !/mojeek\.com\//.test(m[1])) urls.add(m[1]);
      }
    } catch {
      /* nada */
    }
  }
  return [...urls];
}

async function readUrlFile(file) {
  const { readFile } = await import("node:fs/promises");
  const raw = await readFile(path.resolve(file), "utf8");
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^https?:\/\//.test(l));
}

/* --------------------------------------------------------------- análisis */

async function analyze(url) {
  const base = { url, ok: false };
  try {
    const { status, url: finalUrl, text } = await get(url);
    if (status >= 400) return { ...base, status, error: `HTTP ${status}` };
    const text2 = mainText(text);
    const h = headings(text);
    const lds = jsonLd(text);
    return {
      ...base,
      ok: true,
      status,
      finalUrl,
      domain: new URL(finalUrl).hostname.replace(/^www\./, ""),
      title: title(text),
      description: meta(text, "description"),
      lang: (/<html[^>]+lang=["']([^"']+)/i.exec(text) || [])[1] || null,
      published: meta(text, "article:published_time") || meta(text, "datePublished") || null,
      modified: meta(text, "article:modified_time") || null,
      words: wordCount(text2),
      headings: h,
      h2: h.filter((x) => x.level === 2).map((x) => x.text),
      h3: h.filter((x) => x.level === 3).map((x) => x.text),
      faq: faqQuestions(text),
      hasTable: /<table/i.test(text),
      hasFaqSchema: lds.some((b) => JSON.stringify(b["@type"]).includes("FAQPage")),
      schemaTypes: jsonLdTypes(lds),
      images: (text.match(/<img\s/gi) || []).length,
      imagesWithoutAlt: (text.match(/<img\s(?![^>]*\balt=)[^>]*>/gi) || []).length,
      topPhrases: topPhrases(text2, { size: 2, limit: 18 }),
      h1: (/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(text) || [])[1],
    };
  } catch (error) {
    return { ...base, error: error.message };
  }
}

async function wiki(topic) {
  if (!topic) return null;
  try {
    const url = `https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic.replace(/\s+/g, "_"))}`;
    const { text } = await get(url, { accept: "application/json" });
    const data = JSON.parse(text);
    if (!data.extract) return null;
    return { title: data.title, extract: data.extract, url: data.content_urls?.desktop?.page || null };
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------- brief .md */

function toMarkdown(brief) {
  const lines = [];
  lines.push(`# Brief SEO — ${brief.keyword || brief.slug}`, "");
  lines.push(`- **Slug:** \`${brief.slug}\``);
  lines.push(`- **Keyword principal:** ${brief.keyword || "—"}`);
  lines.push(`- **Idioma de trabajo:** ${brief.lang}`);
  lines.push(`- **Fecha del análisis:** ${brief.generatedAt}`);
  lines.push(`- **Competidores analizados:** ${brief.serp.filter((s) => s.ok).length}/${brief.serp.length}`, "");

  if (brief.wiki) {
    lines.push("## Contexto enciclopédico", "", `**${brief.wiki.title}** — ${brief.wiki.extract}`, brief.wiki.url ? `<${brief.wiki.url}>` : "", "");
  }

  lines.push("## SERP analizada", "");
  lines.push("| # | Dominio | Palabras | H2 | FAQ | Tabla | Schema | Publicado |");
  lines.push("|---|---------|----------|----|-----|-------|--------|-----------|");
  brief.serp.forEach((s, i) => {
    if (!s.ok) {
      lines.push(`| ${i + 1} | ${s.url} | — | — | — | — | — | _${s.error}_ |`);
      return;
    }
    lines.push(`| ${i + 1} | ${s.domain} | ${s.words} | ${s.h2.length} | ${s.faq.length} | ${s.hasTable ? "sí" : "no"} | ${s.schemaTypes.join(", ") || "—"} | ${(s.published || "").slice(0, 10) || "—"} |`);
  });
  lines.push("");

  const ok = brief.serp.filter((s) => s.ok);
  if (ok.length) {
    const words = ok.map((s) => s.words).sort((a, b) => a - b);
    const median = words[Math.floor(words.length / 2)];
    lines.push("## Rangos observados", "");
    lines.push(`- Extensión mediana: **${median} palabras** (mín ${words[0]}, máx ${words.at(-1)}).`);
    lines.push(`- H2 por artículo: ${Math.min(...ok.map((s) => s.h2.length))}–${Math.max(...ok.map((s) => s.h2.length))}.`);
    if (median > brief.targetWords) {
      lines.push(`- Para competir por extensión apuntá a **≥ ${Math.round(median * 1.15)} palabras** (el objetivo configurado es ${brief.targetWords}).`);
    }
    lines.push("");
  }

  lines.push("## Estructura de los competidores", "");
  brief.serp.forEach((s, i) => {
    if (!s.ok) return;
    lines.push(`### ${i + 1}. ${s.domain} — ${s.title || "(sin título)"}`, "");
    if (s.description) lines.push(`> ${s.description}`, "");
    if (s.h1) lines.push(`- **H1:** ${stripTags(s.h1).trim()}`);
    lines.push(`- **URL:** ${s.finalUrl}`);
    if (s.h2.length) {
      lines.push("- **H2:**");
      s.h2.forEach((x) => lines.push(`  - ${x}`));
    }
    if (s.faq.length) {
      lines.push("- **Preguntas detectadas:**");
      s.faq.slice(0, 8).forEach((q) => lines.push(`  - ${q}`));
    }
    lines.push("");
  });

  if (brief.commonPhrases?.length) {
    lines.push("## Conceptos que se repiten en la SERP", "");
    lines.push("_Señal de qué espera el usuario: cubrilos con información propia, no copiando frases._", "");
    brief.commonPhrases.forEach((p) => lines.push(`- ${p.phrase} (${p.count}×)`));
    lines.push("");
  }

  if (brief.gaps?.length) {
    lines.push("## Huecos para diferenciarse", "");
    brief.gaps.forEach((g) => lines.push(`- ${g}`));
    lines.push("");
  }

  if (brief.faqIdeas?.length) {
    lines.push("## Preguntas para la sección FAQ", "");
    brief.faqIdeas.forEach((q) => lines.push(`- ${q}`));
    lines.push("");
  }

  lines.push("## Checklist para superar esta SERP", "");
  lines.push(`- [ ] Cubrir el 100% de los H2 comunes y al menos un ángulo que ninguno tenga.`);
  lines.push(`- [ ] Superar las ${brief.recommendedWords} palabras con información útil (nada de relleno).`);
  lines.push(`- [ ] Datos verificables y con fecha: precios, horarios, distancias, temporadas.`);
  lines.push(`- [ ] ${brief.config.faq.min}–${brief.config.faq.max} preguntas frecuentes respondidas en 40–60 palabras.`);
  lines.push(`- [ ] ${brief.config.internalLinksMin}+ enlaces internos a otros posts del blog.`);
  lines.push(`- [ ] Imagen propia con alt descriptivo en ES/PT.`);
  lines.push(`- [ ] Sección "cómo llegar / cuándo ir / qué llevar" cuando la intención sea práctica.`);
  lines.push("");
  return lines.join("\n");
}

/* ------------------------------------------------------------------- main */

async function main() {
  const args = parseArgs();
  const lang = args.lang || "es";
  const slug = args.slug || (args._[0] ? slugify(args._[0]) : null);
  const keyword = args.keyword || args._[0] || "";
  const urls = [].concat(args.url || []);

  if (!slug) {
    console.error("Uso: node research.mjs --slug <slug> --url <url> [--url ...] [--keyword \"...\"] [--topic \"...\"]");
    process.exit(2);
  }

  if (args["url-file"]) urls.push(...(await readUrlFile(args["url-file"])));

  if (args.query) {
    console.log(c.dim(`Descubriendo URLs para: ${args.query}`));
    const found = await discover(args.query);
    urls.push(...found.slice(0, args.top ? Number(args.top) : 8));
  }

  const unique = [...new Set(urls)].filter(Boolean);
  if (!unique.length) {
    console.error(c.red("No hay URLs para analizar."));
    console.error(c.dim("Los buscadores bloquean las peticiones automatizadas: pasá las URLs que devolvió WebSearch con --url <url> (repetible) o --url-file urls.txt."));
    process.exit(2);
  }

  console.log(c.cyan(`Analizando ${unique.length} URL(s)…`));
  const serp = [];
  for (const url of unique) {
    const result = await analyze(url);
    console.log(result.ok ? c.green(`  ✓ ${result.domain} — ${result.words} palabras`) : c.yellow(`  ! ${url} — ${result.error}`));
    serp.push(result);
  }

  const wikiData = await wiki(args.topic);

  const config = await loadConfig();
  const seo = config.seo;
  const ok = serp.filter((s) => s.ok);
  const words = ok.map((s) => s.words).sort((a, b) => a - b);
  const median = words.length ? words[Math.floor(words.length / 2)] : config.blog.targetWords;
  const recommendedWords = Math.max(config.blog.minWords, Math.round(Math.max(median * 1.15, config.blog.targetWords)));

  const phraseCount = new Map();
  ok.forEach((s) => s.topPhrases.forEach((p) => phraseCount.set(p.phrase, (phraseCount.get(p.phrase) || 0) + 1)));
  const commonPhrases = [...phraseCount.entries()]
    .filter(([, n]) => n >= Math.max(2, Math.ceil(ok.length * 0.5)))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([phrase, count]) => ({ phrase, count }));

  const faqIdeas = [...new Set(ok.flatMap((s) => s.faq))].slice(0, 12);

  const headingSet = new Set(ok.flatMap((s) => s.h2.map((h) => h.toLowerCase().trim())));
  const gaps = [];
  if (![...headingSet].some((h) => /precio|cuánto|cuanto|cost|custo|valor/.test(h))) gaps.push("Ningún competidor dedica una sección al **presupuesto real** (precios, entradas, transporte).");
  if (![...headingSet].some((h) => /cuándo|cuando|mejor época|temporada|quando|season/.test(h))) gaps.push("Falta una sección de **mejor época / temporada** con datos del clima y marea.");
  if (!ok.some((s) => s.hasTable)) gaps.push("Nadie usa **tablas comparativas**: una tabla (playas, distancias, precios) suele ganar snippet.");
  if (!ok.some((s) => s.hasFaqSchema)) gaps.push("Ningún competidor marcado con **FAQPage schema**: ventaja directa en resultados enriquecidos.");
  if (!ok.some((s) => s.faq.length)) gaps.push("Ninguno responde **preguntas frecuentes** en formato explícito.");
  if (![...headingSet].some((h) => /error|evitar|no hacer|dica|consejo|tip/.test(h))) gaps.push("Falta el ángulo de **errores a evitar / consejo local** (E-E-A-T: experiencia real).");

  const brief = {
    slug,
    keyword,
    lang,
    generatedAt: new Date().toISOString().slice(0, 10),
    targetWords: config.blog.targetWords,
    recommendedWords,
    config: { faq: seo.faq, internalLinksMin: seo.internalLinksMin, sourcesMin: seo.sourcesMin },
    wiki: wikiData,
    serp,
    commonPhrases,
    faqIdeas,
    gaps,
  };

  const outJson = path.join(PATHS.briefsDir, `${slug}.json`);
  const outMd = path.join(PATHS.briefsDir, `${slug}.md`);
  await writeJson(outJson, brief);
  await writeText(outMd, toMarkdown(brief));

  console.log("");
  console.log(c.green(`Brief listo: ${rel(outMd)}`));
  console.log(c.dim(`Datos: ${rel(outJson)}`));
  if (gaps.length) {
    console.log("");
    console.log(c.bold("Huecos detectados:"));
    gaps.forEach((g) => console.log(`  • ${g.replace(/\*\*/g, "")}`));
  }
  if (recommendedWords > config.blog.targetWords) {
    console.log(c.yellow(`\nExtensión recomendada para competir: ${recommendedWords} palabras.`));
  }
}

main().catch((error) => {
  console.error(c.red(`Error: ${error.message}`));
  process.exit(1);
});
