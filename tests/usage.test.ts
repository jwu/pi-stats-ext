import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { aggregate, getDefaultPaths, parseRange, parseSessionText, refreshCache, type StatsCache } from "../src/stats.js";

const timestamp = "2026-06-01T23:59:59Z";
const usage = { input: 10, output: 2, cacheRead: 3, cacheWrite: 1, cost: { total: 1 } };
const request = { provider: "p", model: "m", usage };
const original = { type: "message", message: { role: "assistant", ...request, model: "alias", responseModel: "m" } };
const mirror = { type: "usage", kind: "subagent", ...request, note: "scout session:child", timestamp: "2026-06-02T00:00:01Z" };

function jsonl(id: string, entries: object[]) {
  return [{ type: "session", id, timestamp }, ...entries.map((entry, i) => ({ id: `${id}-${i}`, timestamp, ...entry }))]
    .map(row => JSON.stringify(row)).join("\n");
}

function cacheOf(sessions: Record<string, object[]>): StatsCache {
  const cache: StatsCache = { version: 3, files: {} };
  for (const [id, entries] of Object.entries(sessions)) {
    const path = `${id}.jsonl`;
    cache.files[path] = { path, mtimeMs: 1, parsedAt: 1, size: 1, session: parseSessionText(jsonl(id, entries), path) };
  }
  return cache;
}

const all = parseRange("all");

test("counts native usage sources, ignores unrelated entries and keeps assistant counts separate", () => {
  const cache = cacheOf({ root: [original, { type: "message", message: { role: "toolResult", usage } },
    { type: "compaction", usage }, { type: "branch_summary", usage }, { type: "usage", kind: "cache_warm", ...request },
    { type: "custom", usage }, { type: "message", message: { role: "user", usage } }, { type: "usage", usage: null }] });
  const stats = aggregate(cache, all);
  assert.equal(stats.eventCount, 5);
  assert.deepEqual(stats.totals, { input: 50, output: 10, cacheRead: 15, cacheWrite: 5, totalTokens: 80, freshTokens: 65, cost: 5, messages: 1 });
  assert.equal(stats.models.find(m => m.key === "p/m")?.cost, 2);
  assert.equal(stats.models.find(m => m.key === "unknown/unknown")?.cost, 3);
});

test("prefers originals before date filtering regardless of file order", () => {
  for (const sessions of [{ parent: [mirror], child: [original] }, { child: [original], parent: [mirror] }]) {
    const cache = cacheOf(sessions);
    assert.equal(aggregate(cache, all).totals.cost, 1);
    assert.equal(aggregate(cache, parseRange("2026-06-01..2026-06-01")).totals.cost, 1);
    assert.equal(aggregate(cache, parseRange("2026-06-02..2026-06-02")).totals.cost, 0);
    assert.equal(aggregate(cache, all).sessions[0]?.key, "child.jsonl");
  }
});

test("uses missing originals once across nested parents, preserving identical requests", () => {
  const copies = { root: [mirror, mirror], parent: [mirror, mirror] };
  for (const child of [[], [original], [original, original]]) {
    const stats = aggregate(cacheOf({ ...copies, child }), all);
    assert.equal(stats.totals.cost, 2);
    assert.equal(stats.totals.messages, child.length);
  }
  assert.equal(aggregate(cacheOf(copies), all).totals.cost, 2);
});

test("does not conflate unrelated sessions, unattributed entries or different models", () => {
  const stats = aggregate(cacheOf({ child: [original], other: [original], parent: [mirror,
    { ...mirror, model: "other" }, { ...mirror, note: "scout" }, { ...mirror, note: "scout call:abc" }],
    root: [{ ...mirror, note: "scout call:abc" }] }), all);
  assert.equal(stats.totals.cost, 5);
});

test("rebuilds v2 from JSONL and preserves deduplication on a cached scan", async t => {
  const root = await mkdtemp(join(tmpdir(), "stats-v3-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const path = getDefaultPaths(root).cachePath;
  assert.notEqual(path, join(root, "pi-stats", "cache.json"));
  await writeFile(join(root, "child.jsonl"), jsonl("child", [original]));
  await writeFile(join(root, "parent.jsonl"), jsonl("parent", [mirror]));
  const first = await refreshCache(root, path);
  await writeFile(path, JSON.stringify({ ...first.cache, version: 2 }));
  const fresh = await refreshCache(root, path);
  assert.equal(fresh.parsedFiles, 2);
  assert.equal(fresh.cache.version, 3);
  const cached = await refreshCache(root, path);
  assert.equal(cached.reusedFiles, 2);
  assert.equal(aggregate(cached.cache, all).totals.cost, 1);
});
