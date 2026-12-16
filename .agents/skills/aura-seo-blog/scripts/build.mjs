#!/usr/bin/env node
/**
 * build.mjs — publica un artículo JSON de seo/posts/ dentro del sitio estático.
 *
 * Qué toca:
 *   1. blog/<slug>/index.html   (página con meta SEO, JSON-LD y contenido estático)
 *   2. blog/assets/articulo.js  (registro en POSTS: navegación, idiomas, compartir)
 *   3. blog/index.html          (tarjeta en la lista + textos i18n de los 3 idiomas)
 *   4. sitemap.xml / robots.txt
 *
 * Uso:
 *   node build.mjs <slug|all> [--dry-run] [--force] [--no-sitemap]
 */
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import {
  loadConfig, loadPost, postFiles, writeText, PATHS, escapeHtml, readingTime,
  findBalanced, readPostsBlocks, parseArgs, c, rel, exists,
} from "./lib.mjs";

const run = promisify(execFile);
const SCRIPTS = path.dirname(fileURLToPath(import.meta.url));

/** El repo mezcla CRLF (HTML) y LF (JS): el código generado respeta el del archivo. */
const eolOf = (text) => (text.includes("\r\n") ? "\r\n" : "\n");
const withEol = (text, eol) => (eol === "\n" ? text : text.replace(/\n/g, eol));

/* --------------------------------------------------------------- registro */

function jsString(value) {
  return JSON.stringify(String(value ?? ""));
}

function templateLiteral(value) {
  return "`" + String(value ?? "").replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${") + "`";
}

/** Bloque de POSTS tal como vive en articulo.js (mismo estilo que los existentes). */
function postsEntry(post, config) {
  const langs = Object.keys(config.locales).filter((l) => post[l]);
  const lines = ["  {"];
  lines.push(`    slug: ${jsString(post.slug)},`);
  lines.push(`    cat: ${jsString(post.category)},`);
  lines.push(`    date: ${jsString(post.date)},`);
  lines.push(`    readMins: ${post.readMins || readingTime(post[config.defaultLang].content, config.blog.wordsPerMinute)},`);
  lines.push(`    img: ${jsString(post.img)},`);
  lines.push(`    imgAlt: { ${langs.map((l) => `${l}: ${jsString(post.imgAlt?.[l] || "")}`).join(", ")} },`);
  const block = linger => {
    const data = post[linger];
    const faq = (data.faq || []).map((f) => `{ q: ${jsString(f.q)}, a: ${jsString(f.a)} }`).join(", ");
    return [
      `      title: ${jsString(data.title)},`,
      `      lede: ${jsString(data.lede)},`,
      `      caption: ${jsString(data.caption || "")},`,
      faq ? `      faq: [${faq}],` : null,
      `      content: ${templateLiteral(data.content)}`,
    ].filter(Boolean).join("\n");
  };
  langs.forEach((l, i) => {
    lines.push(`    ${l}: {`);
    lines.push(block(l));
    lines.push(`    }${i === langs.length - 1 ? "" : ","}`);
  });
  lines.push("  }");
  return lines.join("\n");
}

function upsertPosts(source, entryText, slug) {
  const eol = eolOf(source);
  entryText = withEol(entryText, eol);
  const { arrayStart, blocks } = readPostsBlocks(source);
  const existing = blocks.find((b) => new RegExp(`\\bslug\\s*:\\s*"${slug}"`).test(b.text));
  if (existing) {
    const bodyStart = arrayStart + 1;
    const before = source.slice(0, bodyStart + existing.start);
    const after = source.slice(bodyStart + existing.end + 1);
    return { source: before + entryText.trimStart() + after, mode: "updated" };
  }
  const insertAt = arrayStart + 1;
  return { source: `${source.slice(0, insertAt)}\n${entryText.trimEnd()},${source.slice(insertAt)}`, mode: "added" };
}

/* ------------------------------------------------------------ blog/index */

function findPostsList(html) {
  const start = html.indexOf('<ul class="posts" id="posts">');
  if (start === -1) throw new Error("No se encontró <ul class=\"posts\" id=\"posts\"> en blog/index.html");
  const end = html.indexOf("</ul>", start);
  return { start, end, block: html.slice(start, end) };
}

function shiftIndices(block, delta) {
  return block.replace(/data-(post|post-excerpt)="(\d+)"/g, (_, attr, n) => `data-${attr}="${Number(n) + delta}"`);
}

function cardHtml(post, config, index) {
  const lang = config.defaultLang;
  const t = post[lang];
  const catLabel = (config.categories[post.category] || {})[lang] || post.category;
  const alt = post.imgAlt?.[lang] || "";
  return `        <li class="post rise" style="--i:2">
          <a href="${post.slug}/" aria-label="Leer: ${escapeHtml(t.title)}">
            <figure>
              <img src="${escapeHtml(post.img)}" alt="${escapeHtml(alt)}" width="1200" height="675" loading="lazy">
            </figure>
            <p class="meta"><span class="cat" data-i18n-cat="${post.category}">${escapeHtml(catLabel)}</span><span data-i18n-date="${post.date}"></span></p>
            <h2 data-post="${index}"></h2>
            <p class="excerpt" data-post-excerpt="${index}"></p>
            <span class="read"><span data-i18n="readMore">Leer</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></span>
          </a>
        </li>
`;
}

function i18nArrays(html) {
  const arrays = [];
  const re = /\n(\s*)posts:\s*\[/g;
  let match;
  while ((match = re.exec(html))) {
    const bracket = html.indexOf("[", match.index);
    const end = findBalanced(html, bracket);
    const body = html.slice(bracket + 1, end);
    const entries = [];
    let i = 0;
    while (i < body.length) {
      if (body[i] === "{") {
        const e = findBalanced(body, i);
        // posiciones absolutas (relativas al HTML completo)
        entries.push({ start: bracket + 1 + i, end: bracket + 1 + e, text: body.slice(i, e + 1) });
        i = e + 1;
      } else i++;
    }
    arrays.push({ bracket, end, indent: match[1], entries });
  }
  return arrays;
}

function i18nEntry(post, lang, indent = "          ") {
  const data = post[lang] || post.es;
  const excerpt = (data.metaDescription || data.lede || "").replace(/\s+/g, " ").trim();
  return `{ title: ${jsString(data.title)}, excerpt: ${jsString(excerpt)} }`;
}

function updateBlogIndex(html, post, config) {
  const eol = eolOf(html);
  const { start, end } = findPostsList(html);
  let block = html.slice(start, end);
  const existing = new RegExp(`href="${post.slug}/"`).test(block);

  let index = 0;
  if (existing) {
    const m = /data-post="(\d+)"/.exec(block.slice(block.indexOf(`href="${post.slug}/"`)));
    index = m ? Number(m[1]) : 0;
  } else {
    block = shiftIndices(block, 1);
    const openTag = /^<ul[^>]*>\r?\n?/.exec(block);
    const at = openTag ? openTag[0].length : 0;
    block = block.slice(0, at) + eol + withEol(cardHtml(post, config, 0), eol) + block.slice(at);
    index = 0;
  }
  let next = html.slice(0, start) + block + html.slice(end);

  // los offsets de las listas i18n se calculan sobre el HTML ya modificado
  const arrays = i18nArrays(next);
  if (arrays.length !== 3) throw new Error(`Se esperaban 3 listas i18n "posts" en blog/index.html y hay ${arrays.length}.`);

  // las listas se insertan de atrás hacia adelante para no invalidar los offsets
  const langs = ["es", "pt", "en"];
  const ordered = arrays.map((a, i) => ({ ...a, lang: langs[i] || "es" })).sort((a, b) => b.bracket - a.bracket);
  for (const arr of ordered) {
    const entry = i18nEntry(post, arr.lang);
    let body;
    if (existing && arr.entries[index]) {
      // el post ya estaba: se reemplaza su entrada para no duplicar
      const e = arr.entries[index];
      body = next.slice(arr.bracket + 1, e.start) + entry + next.slice(e.end + 1, arr.end);
    } else if (arr.entries.length) {
      body = `${eol}${arr.indent}  ${entry},` + next.slice(arr.bracket + 1, arr.end);
    } else {
      body = `${eol}${arr.indent}  ${entry}${eol}${arr.indent}`;
    }
    next = next.slice(0, arr.bracket + 1) + body + next.slice(arr.end);
  }
  return next;
}

/* --------------------------------------------------------------- artículo */

function label(config, post, lang) {
  return {
    category: (config.categories[post.category] || {})[lang] || post.category,
    title: post[lang].title,
    lede: post[lang].lede,
    caption: post[lang].caption || "",
    metaDescription: post[lang].metaDescription || post[lang].lede,
    imgAlt: post.imgAlt?.[lang] || "",
  };
}

function formatDate(iso, lang) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = {
    es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
    pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  };
  const list = months[lang] || months.es;
  return `${d} ${list[m - 1]} ${y}`;
}

function jsonLd(post, config, url) {
  const L = label(config, post, config.defaultLang);
  const base = config.baseUrl.replace(/\/$/, "");
  const image = /^https?:/.test(post.img) ? post.img : `${base}${post.img.startsWith("/") ? "" : "/"}${post.img}`;
  const graph = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: L.title,
      description: L.metaDescription,
      image: [image],
      datePublished: post.date,
      dateModified: post.updated || post.date,
      inLanguage: config.locales[config.defaultLang].hreflang,
      articleSection: L.category,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      author: { "@type": "Organization", name: config.brand, url: config.baseUrl },
      publisher: { "@type": "Organization", name: config.brand, url: config.baseUrl },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: config.brand, item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${base}${config.blog.path}` },
        { "@type": "ListItem", position: 3, name: L.title, item: url },
      ],
    },
  ];
  const faq = (post[config.defaultLang].faq || []).filter((f) => f.q && f.a);
  if (faq.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2).replace(/<\/script/gi, "<\\/script");
}

async function renderArticle(post, config, template) {
  const lang = config.defaultLang;
  const L = label(config, post, lang);
  const base = config.baseUrl.replace(/\/$/, "");
  const url = `${base}${config.blog.path}${post.slug}/`;
  const readMins = post.readMins || readingTime(post[lang].content, config.blog.wordsPerMinute);
  const readLabel = { es: `${readMins} min de lectura`, pt: `${readMins} min de leitura`, en: `${readMins} min read` }[lang];
  const metaTitle = L.title.length + config.brand.length + 3 <= config.seo.titleMax
    ? `${L.title} | ${config.brand}`
    : L.title;

  const values = {
    LANG: config.locales[lang].hreflang,
    META_TITLE: escapeHtml(metaTitle),
    META_DESCRIPTION: escapeHtml(L.metaDescription),
    CANONICAL: url,
    BRAND: escapeHtml(config.brand),
    OG_TITLE: escapeHtml(L.title),
    OG_DESCRIPTION: escapeHtml(L.metaDescription),
    OG_LOCALE: lang === "pt" ? "pt_BR" : lang,
    OG_IMAGE: escapeHtml(/^https?:/.test(post.img) ? post.img : base + post.img),
    OG_IMAGE_ALT: escapeHtml(L.imgAlt),
    PUBLISHED: post.date,
    MODIFIED: post.updated || post.date,
    CATEGORY: escapeHtml(L.category),
    CATEGORY_LABEL: escapeHtml(L.category),
    DATE: post.date,
    DATE_LABEL: formatDate(post.date, lang),
    READ_MINS: readMins,
    READ_LABEL: readLabel,
    TITLE: escapeHtml(L.title),
    LEDE: escapeHtml(L.lede),
    IMG: escapeHtml(post.img),
    IMG_ALT: escapeHtml(L.imgAlt),
    CAPTION: escapeHtml(L.caption),
    CONTENT: post[lang].content,
    JSONLD: jsonLd(post, config, url),
    SLUG: post.slug,
  };

  return template.replace(/\{\{([A-Z_]+)\}\}/g, (full, key) => (key in values ? values[key] : full));
}

/* ------------------------------------------------------------------- main */

async function buildOne(post, config, { dryRun }) {
  const template = await readFile(PATHS.template, "utf8");
  const articleHtml = await renderArticle(post, config, template);
  const articlePath = path.join(PATHS.blog, post.slug, "index.html");

  const source = await readFile(PATHS.articleData, "utf8");
  const { source: nextSource, mode } = upsertPosts(source, postsEntry(post, config), post.slug);

  const indexHtml = await readFile(PATHS.blogIndex, "utf8");
  const nextIndex = updateBlogIndex(indexHtml, post, config);

  const changes = [
    { file: articlePath, content: articleHtml, label: exists(articlePath) ? "actualizado" : "creado" },
    { file: PATHS.articleData, content: nextSource, label: mode === "updated" ? "actualizado" : "creado" },
    { file: PATHS.blogIndex, content: nextIndex, label: "actualizado" },
  ];

  if (!dryRun) {
    for (const change of changes) await writeText(change.file, change.content);
  }
  return { changes, articlePath };
}

async function main() {
  const args = parseArgs();
  const target = args._[0];
  if (!target) {
    console.error("Uso: node build.mjs <slug|all> [--dry-run] [--force] [--no-sitemap]");
    process.exit(2);
  }

  const config = await loadConfig();
  const dryRun = Boolean(args["dry-run"]);

  const files = target === "all" ? await postFiles() : [target];
  if (!files.length) {
    console.error(c.red("No hay posts para construir."));
    process.exit(2);
  }

  let built = 0;
  for (const file of files) {
    const post = await loadPost(file);
    if (!post.slug) {
      console.log(c.red(`✗ ${rel(post.__file || file)}: sin slug.`));
      continue;
    }

    // gate de calidad: no se publica nada que no pase el validador
    if (!args.force) {
      try {
        await run(process.execPath, [path.join(SCRIPTS, "validate.mjs"), post.slug], {
          cwd: SCRIPTS,
        });
      } catch (error) {
        const output = (error.stdout || "") + (error.stderr || "");
        console.log(c.red(`\n✗ ${post.slug} no pasó la validación. Corregí los errores o usá --force.\n`));
        console.log(output.trim());
        process.exitCode = 1;
        continue;
      }
    }

    const { changes, articlePath } = await buildOne(post, config, { dryRun });
    built++;
    console.log(`${dryRun ? c.yellow("•") : c.green("✓")} ${c.bold(post.slug)}`);
    for (const change of changes) {
      console.log(`   ${change.label.padEnd(11)} ${rel(change.file)}`);
    }
    if (post.status && post.status !== "published") {
      console.log(c.yellow(`   ! status="${post.status}": no publiques hasta marcarlo como published.`));
    }
    if (dryRun) console.log(c.dim(`   (dry-run: no se escribió nada; el HTML resultante tendría ${changes[0].content.length} caracteres)`));
    void articlePath;
  }

  if (built && !args["no-sitemap"] && !dryRun) {
    const { execFile: exec } = await import("node:child_process");
    await new Promise((resolve) => {
      exec(process.execPath, [path.join(SCRIPTS, "sitemap.mjs")], (error, stdout) => {
        if (stdout) process.stdout.write(stdout);
        if (error) console.log(c.yellow("No se pudo regenerar el sitemap."));
        resolve();
      });
    });
  }

  if (built && config.baseUrlIsPlaceholder) {
    console.log("");
    console.log(c.yellow("⚠ baseUrl sigue en https://TU-DOMINIO.example: canonical, og:url y sitemap quedan con el dominio de ejemplo."));
    console.log(c.dim("  Editalo en seo/site.config.json antes de desplegar."));
  }
}

main().catch((error) => {
  console.error(c.red(`Error: ${error.message}`));
  process.exit(1);
});
