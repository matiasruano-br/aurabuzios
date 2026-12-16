#!/usr/bin/env node
/**
 * queue.mjs — backlog editorial de seo/queue.json.
 *
 * Uso:
 *   node queue.mjs list [--status idea]
 *   node queue.mjs next            # devuelve el tema de mayor prioridad pendiente
 *   node queue.mjs add "Título" --keyword "kw" --intent informational --cluster playas --priority 4
 *   node queue.mjs set <id> --status drafting
 *   node queue.mjs rm <id>
 */
import { readJson, writeJson, PATHS, parseArgs, c, slugify, exists } from "./lib.mjs";

const EMPTY = { version: 1, items: [] };

const STATUSES = ["idea", "researching", "drafting", "ready", "published", "skipped"];
const INTENTS = ["informational", "commercial", "transactional", "navigational"];

async function load() {
  if (!exists(PATHS.queue)) return { ...EMPTY, items: [] };
  return readJson(PATHS.queue);
}

async function save(queue) {
  await writeJson(PATHS.queue, queue);
}

function scoreItem(item) {
  const intentWeight = { transactional: 1.15, commercial: 1.1, informational: 1, navigational: 0.8 };
  const priority = Number(item.priority || 3);
  return Number(((priority * (intentWeight[item.intent] || 1)) / 5).toFixed(2));
}

function table(items) {
  if (!items.length) {
    console.log(c.dim("La cola está vacía."));
    return;
  }
  const idWidth = Math.max(...items.map((i) => String(i.id).length), 8);
  const width = Math.min(Math.max(...items.map((i) => String(i.title).length), 10), 46);
  console.log(c.bold(`${"ID".padEnd(idWidth)}  ${"PRI".padEnd(3)} ${"ESTADO".padEnd(11)} ${"TÍTULO".padEnd(width)}  KEYWORD`));
  for (const item of items) {
    const color = item.status === "published" ? c.green : item.status === "ready" ? c.cyan : item.status === "skipped" ? c.dim : (x) => x;
    const title = String(item.title).length > width ? `${String(item.title).slice(0, width - 1)}…` : String(item.title);
    console.log(color(`${String(item.id).padEnd(idWidth)}  ${String(item.priority || 3).padEnd(3)} ${item.status.padEnd(11)} ${title.padEnd(width)}  ${item.keyword || ""}`));
  }
}

async function main() {
  const args = parseArgs();
  const cmd = args._[0] || "list";
  const queue = await load();

  if (cmd === "list") {
    let items = queue.items;
    if (args.status) items = items.filter((i) => i.status === args.status);
    items = items.slice().sort((a, b) => scoreItem(b) - scoreItem(a));
    table(items);
    const pending = queue.items.filter((i) => ["idea", "researching", "drafting"].includes(i.status)).length;
    console.log(c.dim(`\n${pending} tema(s) pendiente(s) · ${queue.items.filter((i) => i.status === "published").length} publicado(s)`));
    return;
  }

  if (cmd === "next") {
    const items = queue.items
      .filter((i) => ["idea", "researching"].includes(i.status))
      .sort((a, b) => scoreItem(b) - scoreItem(a));
    if (!items.length) {
      console.log(c.yellow("No hay temas pendientes. Investigá una oportunidad nueva y agregala con `queue.mjs add`."));
      process.exit(0);
    }
    const item = items[0];
    console.log(JSON.stringify(item, null, 2));
    return;
  }

  if (cmd === "add") {
    const title = args._[1];
    if (!title) {
      console.error('Uso: node queue.mjs add "Título del artículo" --keyword "..." [--intent informational] [--cluster playas] [--priority 4]');
      process.exit(2);
    }
    const id = args.slug || slugify(title);
    if (queue.items.some((i) => i.id === id)) {
      console.error(c.red(`Ya existe un tema con id "${id}".`));
      process.exit(1);
    }
    if (args.intent && !INTENTS.includes(args.intent)) {
      console.error(c.red(`--intent debe ser uno de: ${INTENTS.join(", ")}`));
      process.exit(2);
    }
    const item = {
      id,
      title,
      keyword: args.keyword || "",
      lang: args.lang || "es",
      intent: args.intent || "informational",
      cluster: args.cluster || "",
      priority: Number(args.priority || 3),
      status: "idea",
      notes: args.notes || "",
      createdAt: new Date().toISOString().slice(0, 10),
      score: 0,
    };
    item.score = scoreItem(item);
    queue.items.push(item);
    await save(queue);
    console.log(c.green(`✓ Idea agregada: ${id} (score ${item.score})`));
    return;
  }

  if (cmd === "set") {
    const id = args._[1];
    const item = queue.items.find((i) => i.id === id);
    if (!item) {
      console.error(c.red(`No existe "${id}".`));
      process.exit(1);
    }
    if (args.status) {
      if (!STATUSES.includes(args.status)) {
        console.error(c.red(`--status debe ser uno de: ${STATUSES.join(", ")}`));
        process.exit(2);
      }
      item.status = args.status;
    }
    for (const key of ["title", "keyword", "intent", "cluster", "notes"]) {
      if (typeof args[key] === "string") item[key] = args[key];
    }
    if (args.priority) item.priority = Number(args.priority);
    item.score = scoreItem(item);
    item.updatedAt = new Date().toISOString().slice(0, 10);
    await save(queue);
    console.log(c.green(`✓ ${id} → ${item.status}`));
    return;
  }

  if (cmd === "rm") {
    const id = args._[1];
    const before = queue.items.length;
    queue.items = queue.items.filter((i) => i.id !== id);
    await save(queue);
    console.log(before === queue.items.length ? c.yellow("No se encontró el id.") : c.green(`✓ Eliminado ${id}`));
    return;
  }

  console.error(`Comandos: list | next | add | set | rm`);
  process.exit(2);
}

main().catch((error) => {
  console.error(c.red(`Error: ${error.message}`));
  process.exit(1);
});
