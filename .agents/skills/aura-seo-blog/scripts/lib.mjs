/**
 * lib.mjs — utilidades compartidas por los scripts de la skill aura-seo-blog.
 *
 * No tiene dependencias externas: sólo Node ≥ 20 (fetch, fs/promises).
 * Todo el conocimiento de "dónde vive cada cosa" en el proyecto está acá.
 */
import { readFile, writeFile, readdir, mkdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** Raíz del proyecto: .agents/skills/aura-seo-blog/scripts → ../../../..
 *  AURA_ROOT permite apuntar a una copia de prueba (tests del build). */
export const ROOT = process.env.AURA_ROOT ? path.resolve(process.env.AURA_ROOT) : path.resolve(HERE, "../../../..");

export const PATHS = {
  root: ROOT,
  config: path.join(ROOT, "seo/site.config.json"),
  postsDir: path.join(ROOT, "seo/posts"),
  briefsDir: path.join(ROOT, "seo/briefs"),
  reportsDir: path.join(ROOT, "seo/reports"),
  queue: path.join(ROOT, "seo/queue.json"),
  blog: path.join(ROOT, "blog"),
  blogIndex: path.join(ROOT, "blog/index.html"),
  articleData: path.join(ROOT, "blog/assets/articulo.js"),
  sitemap: path.join(ROOT, "sitemap.xml"),
  robots: path.join(ROOT, "robots.txt"),
  template: path.join(HERE, "../assets/article-template.html"),
};

/* ------------------------------------------------------------------ config */

export async function loadConfig() {
  const raw = await readFile(PATHS.config, "utf8");
  return JSON.parse(raw);
}

/* ------------------------------------------------------------------- files */

export async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

export async function writeJson(file, data) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(data, null, 2) + "\n", "utf8");
}

export async function writeText(file, text) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text, "utf8");
}

export function exists(file) {
  return existsSync(file);
}

export async function postFiles() {
  if (!existsSync(PATHS.postsDir)) return [];
  const names = await readdir(PATHS.postsDir);
  return names.filter((n) => n.endsWith(".json")).map((n) => path.join(PATHS.postsDir, n));
}

export async function loadPost(slugOrFile) {
  const file = slugOrFile.endsWith(".json")
    ? path.resolve(slugOrFile)
    : path.join(PATHS.postsDir, `${slugOrFile}.json`);
  if (!existsSync(file)) {
    throw new Error(`No existe el post: ${path.relative(ROOT, file)}`);
  }
  const data = await readJson(file);
  data.__file = file;
  return data;
}

/* -------------------------------------------------------------------- text */

const ACCENTS = { á: "a", à: "a", ä: "a", â: "a", ã: "a", é: "e", è: "e", ë: "e", ê: "e", í: "i", ì: "i", ï: "i", î: "i", ó: "o", ò: "o", ö: "o", ô: "o", õ: "o", ú: "u", ù: "u", ü: "u", û: "u", ñ: "n", ç: "c" };

export function deaccent(text) {
  return String(text).toLowerCase().replace(/[áàäâãéèëêíìïîóòöôõúùüûñç]/g, (c) => ACCENTS[c] || c);
}

export function slugify(text) {
  return deaccent(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 80);
}

export function stripTags(html) {
  return String(html)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Reglas por idioma para contar tokens de forma razonable (es/pt/en). */
export function words(text) {
  const clean = stripTags(text).replace(/[«»“”"'()\[\]—–]/g, " ");
  return clean.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
}

export function wordCount(text) {
  return words(text).length;
}

export function readingTime(text, wpm = 200) {
  return Math.max(1, Math.round(wordCount(text) / wpm));
}

/** n-gramas frecuentes, para detectar de qué habla un competidor. */
export function topPhrases(text, { size = 3, limit = 15, minLength = 3 } = {}) {
  const tokens = deaccent(stripTags(text))
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
  const counts = new Map();
  for (let i = 0; i + size <= tokens.length; i++) {
    const gram = tokens.slice(i, i + size).join(" ");
    counts.set(gram, (counts.get(gram) || 0) + 1);
  }
  return [...counts.entries()]
    .filter(([g]) => g.length >= minLength)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([phrase, count]) => ({ phrase, count }));
}

/** Veces que aparece la keyword (o sus palabras, si es una frase) en el texto. */
export function occurrences(text, keyword) {
  const haystack = ` ${deaccent(stripTags(text))} `;
  const needle = deaccent(keyword).trim();
  if (!needle) return 0;
  let count = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    count++;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return count;
}

export function density(text, keyword) {
  const total = wordCount(text);
  if (!total) return 0;
  const hits = occurrences(text, keyword);
  const keyWords = words(keyword).length || 1;
  return (hits * keyWords * 100) / total;
}

/* --------------------------------------------------------- HTML del artículo */

const ALLOWED_TAGS = new Set(["p", "h2", "h3", "h4", "ul", "ol", "li", "strong", "em", "b", "i", "a", "blockquote", "div", "br", "figure", "figcaption", "span", "table", "thead", "tbody", "tr", "th", "td"]);

export function auditHtml(html) {
  const issues = [];
  const tags = [...String(html).matchAll(/<\/?([a-z0-9-]+)([^>]*)>/gi)];
  let open = 0;
  const stack = [];
  for (const [full, rawTag, attrs] of tags) {
    const tag = rawTag.toLowerCase();
    const closing = full.startsWith("</");
    const selfClosing = /\/>$/.test(full) || tag === "br";
    if (!ALLOWED_TAGS.has(tag)) issues.push(`Etiqueta no permitida: <${tag}>`);
    if (closing) open--;
    else if (!selfClosing) open++;
    if (closing) {
      const last = stack.pop();
      if (last && last !== tag) issues.push(`Cierre desordenado: <${last}> cerrado por </${tag}>`);
    } else if (!selfClosing) stack.push(tag);

    if (tag === "a" && !closing) {
      const href = /href\s*=\s*["']([^"']*)["']/i.exec(attrs);
      if (!href) issues.push("<a> sin href");
      else if (/^https?:/i.test(href[1]) && !/rel\s*=\s*["'][^"']*noopener/i.test(attrs)) {
        issues.push(`Enlace externo sin rel="noopener": ${href[1]}`);
      }
    }
    if (tag === "div" && !closing) {
      const cls = /class\s*=\s*["']([^"']*)["']/i.exec(attrs);
      if (cls && !/^(tip|nota|aviso)$/.test(cls[1].trim())) issues.push(`<div class="${cls[1]}"> no existe en el diseño del sitio`);
    }
  }
  if (open !== 0) issues.push(`HTML desbalanceado (${open > 0 ? "faltan cierres" : "cierres de más"})`);
  return [...new Set(issues)];
}

export function headings(html) {
  return [...String(html).matchAll(/<h([2-4])[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    text: stripTags(m[2]),
  }));
}

export function links(html) {
  return [...String(html).matchAll(/<a\s[^>]*href\s*=\s*["']([^"']+)["'][^>]*>/gi)].map((m) => m[1]);
}

/* ------------------------------------------------- POSTS dentro de articulo.js */

/**
 * Recorre un archivo JS y devuelve el índice del cierre que corresponde a la
 * apertura dada, ignorando llaves dentro de strings, templates y comentarios.
 */
export function findBalanced(source, startIndex) {
  const openChar = source[startIndex];
  const pairs = { "{": "}", "[": "]", "(": ")" };
  const closeChar = pairs[openChar];
  if (!closeChar) throw new Error(`findBalanced: se esperaba {, [ o ( en ${startIndex}`);
  let depth = 0;
  let i = startIndex;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "/" && source[i + 1] === "/") {
      i = source.indexOf("\n", i);
      if (i === -1) break;
      continue;
    }
    if (ch === "/" && source[i + 1] === "*") {
      i = source.indexOf("*/", i + 2);
      if (i === -1) break;
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      i = skipString(source, i);
      continue;
    }
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  throw new Error("findBalanced: no se encontró el cierre");
}

function skipString(source, start) {
  const quote = source[start];
  let i = start + 1;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === quote) return i + 1;
    i++;
  }
  return i;
}

/** Extrae la lista POSTS de blog/assets/articulo.js como bloques de texto. */
export function readPostsBlocks(source) {
  const anchor = source.indexOf("const POSTS = [");
  if (anchor === -1) throw new Error("No se encontró `const POSTS = [` en articulo.js");
  const arrayStart = source.indexOf("[", anchor);
  const arrayEnd = findBalanced(source, arrayStart);
  const body = source.slice(arrayStart + 1, arrayEnd);

  const blocks = [];
  let i = 0;
  while (i < body.length) {
    if (body[i] === "{") {
      const end = findBalanced(body, i);
      blocks.push({ start: i, end, text: body.slice(i, end + 1) });
      i = end + 1;
    } else i++;
  }
  return { arrayStart, arrayEnd, body, blocks };
}

function field(block, name) {
  const m = new RegExp(`\\b${name}\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`).exec(block);
  return m ? m[1].replace(/\\"/g, '"') : null;
}

function localizedField(block, lang, name) {
  const langIndex = block.indexOf(`${lang}:`);
  if (langIndex === -1) return null;
  const sub = block.slice(langIndex);
  return field(sub, name);
}

/** Contenido HTML de un idioma: `content: `...`` dentro del bloque del post. */
export function localizedContent(block, lang) {
  const langIndex = block.indexOf(`${lang}:`);
  if (langIndex === -1) return "";
  const sub = block.slice(langIndex);
  const m = /\bcontent:\s*`([\s\S]*?)`\s*,?\s*\n?\s*}/.exec(sub);
  if (!m) return "";
  return m[1].replace(/\\`/g, "`").replace(/\\\$\{/g, "${").replace(/\\\\/g, "\\");
}

/** Resumen de los posts ya publicados en el sitio (lee articulo.js). */
export async function existingPosts() {
  const source = await readFile(PATHS.articleData, "utf8");
  const { blocks } = readPostsBlocks(source);
  return blocks.map(({ text }) => ({
    slug: field(text, "slug"),
    cat: field(text, "cat"),
    date: field(text, "date"),
    readMins: Number(field(text, "readMins") || 0),
    img: field(text, "img"),
    status: field(text, "status") || "published",
    title: { es: localizedField(text, "es", "title"), pt: localizedField(text, "pt", "title"), en: localizedField(text, "en", "title") },
    lede: { es: localizedField(text, "es", "lede"), pt: localizedField(text, "pt", "lede"), en: localizedField(text, "en", "lede") },
    block: text,
  }));
}

/* ------------------------------------------------------------------- CLI */

export function parseArgs(argv = process.argv.slice(2)) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      const value = next === undefined || next.startsWith("--") ? true : next;
      if (value !== true) i++;
      if (key in out) out[key] = [].concat(out[key], value);
      else out[key] = value;
    } else out._.push(arg);
  }
  return out;
}

/* ------------------------------------------------------------------ output */

const color = process.stdout.isTTY && !process.env.NO_COLOR;
export const c = {
  bold: (s) => (color ? `\x1b[1m${s}\x1b[0m` : s),
  dim: (s) => (color ? `\x1b[2m${s}\x1b[0m` : s),
  red: (s) => (color ? `\x1b[31m${s}\x1b[0m` : s),
  green: (s) => (color ? `\x1b[32m${s}\x1b[0m` : s),
  yellow: (s) => (color ? `\x1b[33m${s}\x1b[0m` : s),
  cyan: (s) => (color ? `\x1b[36m${s}\x1b[0m` : s),
};

export function rel(file) {
  return path.relative(ROOT, file).split(path.sep).join("/");
}
