import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fetchEngines } from "./engines-fetch.mjs";
import { asset, engineRelease, engines } from "./engines.mjs";

const platform = "linux-x64-gnu";
const sha256 = bytes => "sha256:" + createHash("sha256").update(bytes).digest("hex");

async function fixture(t) {
  const base = await mkdtemp(join(tmpdir(), "ows-engines-fetch-"));
  t.after(() => rm(base, { recursive: true, force: true }));
  const files = {
    "pnpm-workspace.yaml": "packages:\n  - engines/*\n",
    "LICENSE": "fixture\n",
    "scripts/build-engines.mjs": "",
    "scripts/engines.mjs": "",
    "scripts/engine-licenses.mjs": "",
    "scripts/licenses.mjs": "",
    "engines/Cargo.lock": "",
    "engines/search/package.json": JSON.stringify({
      name: "fixture-search", version: "1.0.0",
      openWorkspace: { engine: { kind: "napi", crate: "fixture", npmPrefix: "fixture-search" } },
    }),
  };
  for (const [name, contents] of Object.entries(files)) {
    const path = join(base, name);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, contents);
  }
  const [engine] = engines(base);
  return { base, tag: engineRelease(base), name: asset(engine, platform, base) };
}

test("engine downloads fail closed when the committed pin is missing", async t => {
  const { base } = await fixture(t);
  let calls = 0;
  const fetcher = async () => { calls++; return Response.json({ assets: [] }); };
  await assert.rejects(
    fetchEngines({ optional: false, base, platform, pins: { engines: {} }, fetcher }),
    /No committed SHA-256 pin/,
  );
  assert.equal(calls, 0, "release metadata is not trusted without a pin");
});

test("engine release metadata cannot replace the committed digest", async t => {
  const { base, tag, name } = await fixture(t);
  const pinned = "sha256:" + "1".repeat(64);
  const remote = "sha256:" + "2".repeat(64);
  const pins = { engines: { [tag]: { [name]: pinned } } };
  const urls = [];
  const fetcher = async url => {
    urls.push(String(url));
    if (String(url).startsWith("https://api.github.com/")) {
      return Response.json({ assets: [{ name, digest: remote, browser_download_url: "https://assets.invalid/engine" }] });
    }
    return new Response("tampered");
  };
  await assert.rejects(
    fetchEngines({ optional: false, base, platform, pins, fetcher }),
    /matching verified binary unavailable/,
  );
  assert.deepEqual(urls, ["https://api.github.com/repos/dream-num/openworkspace/releases/tags/" + tag]);
});

test("engine bytes and cache receipt use the pinned digest", async t => {
  const { base, tag, name } = await fixture(t);
  const bytes = Buffer.from("pinned engine bytes");
  const pinned = sha256(bytes);
  const pins = { engines: { [tag]: { [name]: pinned } } };
  const fetcher = async url => String(url).startsWith("https://api.github.com/")
    ? Response.json({ assets: [{ name, digest: pinned, browser_download_url: "https://assets.invalid/engine" }] })
    : new Response(bytes);
  await fetchEngines({ optional: false, base, platform, pins, fetcher });
  const cached = join(base, ".data/engines-cache", name);
  assert.deepEqual(await readFile(cached), bytes);
  assert.equal(await readFile(cached + ".release", "utf8"), tag + " " + pinned);
});
