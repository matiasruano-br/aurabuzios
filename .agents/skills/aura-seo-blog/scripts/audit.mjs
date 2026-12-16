#!/usr/bin/env node
/**
 * audit.mjs — radiografía del blog publicado.
 *
 * Detecta contenido fino, desactualizado, canibalización, enlaces rotos y
 * huecos temáticos. Escribe un informe en seo/reports/ y resume en consola.
 *
 * Uso:
 *   node audit.mjs [--json] [--no-write]
 */
import { writeText, loadConfig, existingPosts, localizedContent, PATHS, parseArgs, c, rel, wordCount, stripTags, links, headings, deaccent } from "./lib.mjs";
import path from "node:path";

const MONTHS = 12;

function monthsBetween(isoDate, now = new Date()) {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return null;
  return (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
}

async function main() {
  const args = parseArgs();
  const config = await loadConfig();
  const posts = await existingPosts();
  const now = new Date();
  const slugs = new Set(posts.map((p) => p.slug));

  const rows = posts.map((p) => {
    const content = localizedContent(p.block, config.defaultLang);
    const ptContent = localizedContent(p.block, "pt");
    const w = wordCount(content);
    const h2 = headings(content).filter((x) => x.level === 2);
    const out = links(content);
    const internal = out.filter((href) => /^\.\.?\//.test(href) || href.startsWith("/blog/"));
    const internalSlugs = internal
      .map((href) => href.replace(/^.*?\/blog\//, "").replace(/^\.\.\//, "").replace(/\/.*$/, ""))
      .filter(Boolean);
    const missing = internalSlugs.filter((s) => !slugs.has(s) && s !== p.slug);
    const age = monthsBetween(p.date, now);
    const issues = [];

    if (w < config.blog.minWords) issues.push({ severity: "high", text: `Contenido fino: ${w} palabras (mínimo ${config.blog.minWords}).` });
    else if (w < config.blog.targetWords) issues.push({ severity: "medium", text: `${w} palabras, por debajo del objetivo ${config.blog.targetWords}.` });
    if (h2.length < 3) issues.push({ severity: "high", text: `Sólo ${h2.length} H2.` });
    if (!/<div class="tip"|<blockquote/i.test(content)) issues.push({ severity: "low", text: "Sin bloque «Tip Aura» ni cita: pierde voz de marca." });
    if (!internal.length) issues.push({ severity: "medium", text: "Sin enlaces internos." });
    if (missing.length) issues.push({ severity: "high", text: `Enlaces internos rotos: ${missing.join(", ")}.` });
    if (age !== null && age >= MONTHS) issues.push({ severity: "medium", text: `Publicado hace ${age} meses: revisar datos y actualizar.` });
    if (ptContent && w && wordCount(ptContent) < w * 0.7) issues.push({ severity: "low", text: "Versión PT notablemente más corta que ES." });
    if (!p.img) issues.push({ severity: "high", text: "Sin imagen principal." });

    return { slug: p.slug, title: p.title, cat: p.cat, date: p.date, words: w, h2: h2.length, internal: internal.length, age, issues };
  });

  /* canibalización: títulos muy parecidos o misma keyword repetida */
  const byTitle = new Map();
  rows.forEach((r) => {
    const key = deaccent(String(r.title[config.defaultLang] || "")).split(/\s+/).slice(0, 3).join(" ");
    if (!key) return;
    byTitle.set(key, [...(byTitle.get(key) || []), r.slug]);
  });
  const clusters = [...byTitle.entries()].filter(([, list]) => list.length > 1);

  /* cobertura por categoría */
  const byCat = {};
  rows.forEach((r) => {
    byCat[r.cat] = byCat[r.cat] || { count: 0, words: 0 };
    byCat[r.cat].count++;
    byCat[r.cat].words += r.words;
  });

  const high = rows.flatMap((r) => r.issues.filter((i) => i.severity === "high").map((i) => ({ slug: r.slug, ...i })));
  const medium = rows.flatMap((r) => r.issues.filter((i) => i.severity === "medium").map((i) => ({ slug: r.slug, ...i })));

  if (args.json) {
    console.log(JSON.stringify({ generatedAt: now.toISOString(), posts: rows, clusters, byCat, high, medium }, null, 2));
    return;
  }

  console.log(c.bold(`\nAuditoría de contenido — ${rows.length} posts`));
  console.log(c.dim(`Categorías: ${Object.entries(byCat).map(([k, v]) => `${k} (${v.count})`).join(" · ")}\n`));

  rows
    .slice()
    .sort((a, b) => b.issues.length - a.issues.length || b.words - a.words)
    .forEach((r) => {
      const flag = r.issues.some((i) => i.severity === "high") ? c.red("✗") : r.issues.length ? c.yellow("!") : c.green("✓");
      console.log(`${flag} ${c.bold(r.slug)} ${c.dim(`— ${r.words} palabras · ${r.h2} H2 · ${r.internal} internos · ${r.date}`)}`);
      r.issues.forEach((i) => {
        const icon = i.severity === "high" ? c.red("   ✗") : i.severity === "medium" ? c.yellow("   !") : c.dim("   ·");
        console.log(`${icon} ${i.text}`);
      });
    });

  if (clusters.length) {
    console.log(c.yellow("\nPosible canibalización (títulos que empiezan igual):"));
    clusters.forEach(([key, list]) => console.log(`  ! "${key}…" → ${list.join(", ")}`));
  }

  console.log("");
  console.log(c.bold(`Prioridad alta: ${high.length} · media: ${medium.length}`));

  if (!args["no-write"]) {
    const lines = [
      `# Auditoría SEO — ${now.toISOString().slice(0, 10)}`,
      "",
      `Posts analizados: **${rows.length}**  ·  Prioridad alta: **${high.length}**  ·  Media: **${medium.length}**`,
      "",
      "## Cobertura por categoría",
      "",
      "| Categoría | Posts | Palabras (ES) |",
      "|---|---|---|",
      ...Object.entries(byCat).map(([k, v]) => `| ${k} | ${v.count} | ${v.words} |`),
      "",
      "## Detalle por post",
      "",
      "| Slug | Palabras | H2 | Internos | Fecha | Problemas |",
      "|---|---|---|---|---|---|",
      ...rows.map((r) => `| ${r.slug} | ${r.words} | ${r.h2} | ${r.internal} | ${r.date} | ${r.issues.map((i) => i.text).join(" · ") || "—"} |`),
      "",
      "## Prioridad alta",
      "",
      ...(high.length ? high.map((i) => `- **${i.slug}** — ${i.text}`) : ["- Nada urgente."]),
      "",
      "## Canibalización",
      "",
      ...(clusters.length ? clusters.map(([k, l]) => `- "${k}…" → ${l.join(", ")}`) : ["- Sin duplicados evidentes."]),
      "",
    ];
    const file = path.join(PATHS.reportsDir, `audit-${now.toISOString().slice(0, 10)}.md`);
    await writeText(file, lines.join("\n"));
    console.log(c.green(`\nInforme: ${rel(file)}`));
  }
}

main().catch((error) => {
  console.error(c.red(`Error: ${error.message}`));
  process.exit(1);
});
