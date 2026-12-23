import assert from "node:assert/strict";
import { test } from "node:test";
import { module as renderModule, parse } from "./sync-license.mjs";

const source = domains => `export const UNIVER_LICENSE = "1-2-abc-def-3";\nexport const UNIVER_LICENSE_KEY = "abc";\n// Authorized domains: ${domains}.\n`;

test("license sync accepts only hostname lists and keeps them inside the comment", () => {
  const parsed = parse(source("localhost, app 127.0.0.1"), "fixture", true);
  assert.equal(parsed.domains, "localhost, app, 127.0.0.1");
  const rendered = renderModule("fixture", parsed);
  assert.match(rendered, /Authorized domains: localhost, app, 127\.0\.0\.1\./);
  assert.equal(rendered.match(/\*\//g)?.length, 1);
});

test("license sync rejects comment delimiters in remotely supplied domains", () => {
  assert.throws(
    () => parse(source("localhost, */ export const INJECTED = true; /*"), "fixture", true),
    /invalid Authorized domains/,
  );
  assert.throws(() => parse(source("localhost").replace(/\.\n$/, "\n"), "fixture", true), /invalid Authorized domains/);
  // Keep the renderer safe even if a caller bypasses parse.
  const rendered = renderModule("fixture", { license: "1-2-abc-def-3", domains: "localhost */ export const INJECTED = true; /*" });
  assert.equal(rendered.match(/\*\//g)?.length, 1);
  assert.ok(!rendered.includes("*/ export const INJECTED"));
});
