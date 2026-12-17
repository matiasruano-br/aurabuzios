#!/usr/bin/env node
/**
 * prerender.mjs — escribe el texto en español dentro del HTML, para que Google
 * lo lea sin ejecutar JavaScript.
 *
 * El sitio arma textos con `data-i18n` (index.html) y `data-post` (blog/index.html)
 * desde el JS. El HTML servido queda con los nodos vacíos: para un crawler esas
 * páginas no tienen contenido. Este script los rellena con los valores del
 * español; el JS los sigue sobrescribiendo al cambiar de idioma.
 *
 * Idempotente: sólo toca los nodos vacíos.
 *
 * Uso:
 *   node prerender.mjs [--dry-run]
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { PATHS, writeText, exists, rel, parseArgs, c, escapeHtml } from "./lib.mjs";

/** Extrae un objeto literal JS que empieza en la primera aparición de `anchor`. */
function evalLiteral(source, anchor) {
  const at = source.indexOf(anchor);
  if (at < 0) return null;
  const start = source.indexOf("{", at);
  let depth = 0;
  let string = null;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (string) {
      if (ch === "\\") { i++; continue; }
      if (ch === string) string = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { string = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) {
      return vm.runInNewContext(`(${source.slice(start, i + 1)})`, Object.create(null), { timeout: 2000 });
    }
  }
  return null;
}

/** El patrón debe capturar (prefijo)(nombre de etiqueta)(cierre). */
function fillEmpty(source, pattern, value) {
  let changed = 0;
  const next = source.replace(pattern, (match, pre, tagName, closing) => {
    changed++;
    return pre + value + closing;
  });
  return { next, changed };
}

async function prerenderHome(dryRun) {
  const file = path.join(PATHS.root, "index.html");
  if (!exists(file)) return 0;
  const source = await readFile(file, "utf8");
  const dict = evalLiteral(source, "const i18n = {");
  const es = dict?.es;
  if (!es) throw new Error("No encontré el diccionario `es` en index.html");

  let html = source;
  let total = 0;
  for (const [key, value] of Object.entries(es)) {
    if (typeof value !== "string") continue;
    const pattern = new RegExp(`(<([a-z]+)[^>]*data-i18n="${key}"[^>]*>)(</\\2>)`, "g");
    const { next, changed } = fillEmpty(html, pattern, escapeHtml(value));
    html = next;
    total += changed;
  }
  if (!dryRun && html !== source) await writeText(file, html);
  console.log(`${c.green("✓")} ${rel(file)} — ${total} texto(s) en el HTML`);
  return total;
}

async function prerenderBlogIndex(dryRun) {
  const file = path.join(PATHS.blog, "index.html");
  if (!exists(file)) return 0;
  const source = await readFile(file, "utf8");
  const arrayAt = source.indexOf("posts: [");
  if (arrayAt < 0) throw new Error("No encontré el array `posts` en blog/index.html");
  const start = source.indexOf("[", arrayAt);
  let depth = 0;
  let string = null;
  let end = -1;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (string) {
      if (ch === "\\") { i++; continue; }
      if (ch === string) string = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { string = ch; continue; }
    if (ch === "[") depth++;
    else if (ch === "]" && --depth === 0) { end = i + 1; break; }
  }
  const esPosts = vm.runInNewContext(`(${source.slice(start, end)})`, Object.create(null), { timeout: 2000 });

  let html = source;
  let total = 0;
  esPosts.forEach((post, index) => {
    const title = fillEmpty(
      html,
      new RegExp(`(<(h2) data-post="${index}">)(</\\2>)`, "g"),
      escapeHtml(post.title || "")
    );
    html = title.next;
    total += title.changed;
    const excerpt = fillEmpty(
      html,
      new RegExp(`(<(p) class="excerpt" data-post-excerpt="${index}">)(</\\2>)`, "g"),
      escapeHtml(post.excerpt || "")
    );
    html = excerpt.next;
    total += excerpt.changed;
  });

  if (!dryRun && html !== source) await writeText(file, html);
  console.log(`${c.green("✓")} ${rel(file)} — ${total} texto(s) en el HTML`);
  return total;
}

async function main() {
  const args = parseArgs();
  const dryRun = Boolean(args["dry-run"]);
  await prerenderHome(dryRun);
  await prerenderBlogIndex(dryRun);
  if (dryRun) console.log(c.dim("(dry-run: no se escribió nada)"));
}

main().catch((error) => {
  console.error(c.red(error.message));
  process.exit(1);
});
