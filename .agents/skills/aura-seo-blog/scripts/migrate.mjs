#!/usr/bin/env node
/**
 * migrate.mjs — trae los posts que sólo viven en blog/assets/articulo.js al
 * formato JSON de seo/posts/, para que build.mjs pueda renderizarlos como HTML
 * estático (hoy esas páginas son cáscaras vacías y Google no las indexa).
 *
 * No toca el sitio: sólo escribe seo/posts/<slug>.json.
 *
 * Uso:
 *   node migrate.mjs [--slug <slug>] [--dry-run]
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { PATHS, postFiles, slugify, stripTags, writeJson, rel, parseArgs, c } from "./lib.mjs";

/** Corta un texto en ~max caracteres sin partir palabras. */
function clip(text, max) {
  const value = stripTags(text || "").replace(/\s+/g, " ").trim();
  if (value.length <= max) return value;
  const cut = value.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (space > max * 0.6 ? cut.slice(0, space) : cut).trim();
}

/** Lee el array POSTS de articulo.js y lo evalúa en un contexto vacío. */
async function readLegacyPosts() {
  const source = await readFile(path.join(PATHS.blog, "assets", "articulo.js"), "utf8");
  const start = source.indexOf("const POSTS");
  if (start < 0) throw new Error("No encontré `const POSTS` en articulo.js");
  const open = source.indexOf("[", start);
  let depth = 0;
  let end = -1;
  let string = null;
  for (let i = open; i < source.length; i++) {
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
  if (end < 0) throw new Error("No pude delimitar el array POSTS");
  const literal = source.slice(open, end);
  return vm.runInNewContext(`(${literal})`, Object.create(null), { timeout: 2000 });
}

async function main() {
  const args = parseArgs();
  const dryRun = Boolean(args["dry-run"]);
  const only = args.slug;

  const legacy = await readLegacyPosts();
  // Ya migrado = existe el JSON, no = está en POSTS (los viejos viven en articulo.js).
  const have = new Set((await postFiles()).map((f) => path.basename(f, ".json")));
  const skipped = [];
  let written = 0;

  for (const post of legacy) {
    if (only && post.slug !== only) continue;
    if (!post.slug || have.has(post.slug)) { skipped.push(post.slug); continue; }

    const others = legacy.map((p) => p.slug).filter((s) => s && s !== post.slug);
    const data = {
      slug: post.slug,
      category: post.cat,
      date: post.date,
      status: "published",
      intent: "informational",
      keyword: {},
      img: post.img,
      imgAlt: post.imgAlt || {},
      internalLinks: others.slice(0, 2),
      sources: [],
      __migrated: "Importado desde articulo.js. Falta investigación y fuentes reales.",
    };

    for (const lang of ["es", "pt", "en"]) {
      const block = post[lang];
      if (!block) continue;
      data[lang] = {
        title: block.title || "",
        metaDescription: clip(block.lede || "", 158),
        lede: block.lede || "",
        caption: block.caption || "",
        content: block.content || "",
      };
      if (Array.isArray(block.faq) && block.faq.length) data[lang].faq = block.faq;
    }

    if (!data.es) { console.log(c.red(`✗ ${post.slug}: sin bloque es, se omite.`)); continue; }

    const file = path.join(PATHS.postsDir, `${slugify(post.slug)}.json`);
    if (dryRun) {
      console.log(c.dim(`(dry-run) escribiría ${rel(file)}`));
    } else {
      await writeJson(file, data);
      console.log(c.green("✓") + " " + rel(file));
    }
    written++;
  }

  console.log(`\n${written} post(s) migrados${skipped.length ? `, ${skipped.length} ya existían` : ""}.`);
  if (written) {
    console.log(c.yellow("\nSiguiente paso: node build.mjs all --force"));
    console.log(c.dim("El contenido migrado es corto y no tiene fuentes: el validador va a fallar hasta reescribirlo."));
  }
}

main().catch((error) => {
  console.error(c.red(error.message));
  process.exit(1);
});
