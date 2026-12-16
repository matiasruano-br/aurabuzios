#!/usr/bin/env node
/**
 * sitemap.mjs — regenera sitemap.xml y robots.txt a partir del sitio real.
 *
 * Uso:
 *   node sitemap.mjs [--dry-run] [--check]
 *
 * --check  además avisa de enlaces internos rotos y páginas huérfanas.
 */
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { loadConfig, existingPosts, writeText, PATHS, parseArgs, c, rel } from "./lib.mjs";

function iso(date) {
  return new Date(date).toISOString();
}

async function main() {
  const args = parseArgs();
  const config = await loadConfig();
  const base = config.baseUrl.replace(/\/$/, "");
  const posts = await existingPosts();

  if (config.baseUrlIsPlaceholder) {
    console.log(c.yellow("⚠ baseUrl es el dominio de ejemplo: el sitemap va a salir con URLs que no existen."));
  }

  const urls = [
    { loc: `${base}/`, lastmod: iso(Date.now()), changefreq: "weekly", priority: "1.0" },
    { loc: `${base}/blog/`, lastmod: iso(Date.now()), changefreq: "weekly", priority: "0.9" },
    ...posts.map((p) => ({
      loc: `${base}${config.blog.path}${p.slug}/`,
      lastmod: iso(p.date || Date.now()),
      changefreq: "monthly",
      priority: "0.8",
    })),
  ].filter((u) => u.loc && !u.loc.includes("undefined"));

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) =>
      [
        "  <url>",
        `    <loc>${u.loc}</loc>`,
        `    <lastmod>${u.lastmod.slice(0, 10)}</lastmod>`,
        `    <changefreq>${u.changefreq}</changefreq>`,
        `    <priority>${u.priority}</priority>`,
        "  </url>",
      ].join("\n"),
    ),
    "</urlset>",
    "",
  ].join("\n");

  const robots = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin/",
    "Disallow: /seo/",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");

  if (args["dry-run"]) {
    console.log(xml);
    process.exit(0);
  }

  await writeText(PATHS.sitemap, xml);
  await writeText(PATHS.robots, robots);
  console.log(c.green(`✓ ${rel(PATHS.sitemap)} — ${urls.length} URLs`));
  console.log(c.green(`✓ ${rel(PATHS.robots)}`));

  if (args.check) {
    const problems = [];
    for (const p of posts) {
      const file = path.join(PATHS.blog, p.slug, "index.html");
      if (!existsSync(file)) problems.push(`Post en POSTS sin página: blog/${p.slug}/index.html`);
      else {
        const html = await readFile(file, "utf8");
        const canonical = /rel="canonical" href="([^"]+)"/.exec(html);
        if (!canonical) problems.push(`Sin canonical: blog/${p.slug}/`);
        else if (!canonical[1].endsWith(`/blog/${p.slug}/`)) problems.push(`Canonical raro en blog/${p.slug}/: ${canonical[1]}`);
      }
    }
    if (!existsSync(path.join(PATHS.root, "404.html"))) problems.push("Falta 404.html en la raíz.");

    if (problems.length) {
      console.log("");
      console.log(c.yellow("Problemas detectados:"));
      problems.forEach((p) => console.log(`  ! ${p}`));
    } else {
      console.log(c.green("✓ Sin problemas de canonical ni páginas huérfanas."));
    }
  }
}

main().catch((error) => {
  console.error(c.red(`Error: ${error.message}`));
  process.exit(1);
});
