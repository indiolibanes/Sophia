import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { test } from "node:test";

const at = (path) => new URL(`../${path}`, import.meta.url);

test("delivery models match the manifest", async () => {
  const manifest = JSON.parse(await readFile(at("assets/manifest.json"), "utf8"));
  assert.equal(manifest.length, 5);
  for (const entry of manifest) {
    const bytes = await readFile(at(`assets/${entry.file}`));
    assert.equal(bytes.toString("ascii", 0, 4), "glTF", entry.file);
    assert.equal(bytes.length, entry.bytes, entry.file);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), entry.sha256, entry.file);
    assert.equal(entry.approved_for_publication, false, entry.file);
  }
});

test("every language has the same interface strings", async () => {
  const { TEXT: text } = await import(at("src/strings.js"));
  const keys = (lang) => Object.keys(text[lang]).sort();
  assert.deepEqual(keys("en"), keys("pt"));
  assert.deepEqual(keys("it"), keys("pt"));
});

test("the build is a light page plus its own model files", async () => {
  const html = await readFile(at("dist/index.html"), "utf8");
  assert.ok(!html.includes("/*BUNDLE*/"));
  assert.ok(!/<(script|link)[^>]+(src|href)=["']https?:/i.test(html));
  // the page itself carries no model: each one is a separate, cacheable file on the same origin
  assert.ok((await stat(at("dist/index.html"))).size < 3 * 1024 * 1024);
  const manifest = JSON.parse(await readFile(at("assets/manifest.json"), "utf8"));
  const files = await readdir(at("dist/assets"));
  assert.equal(files.length, manifest.length);
  for (const name of files) {
    assert.match(name, /^[a-z-]+-[A-Z0-9]{8}\.glb$/, name);
    assert.ok(html.includes(`./assets/${name}`), name);
    const bytes = await readFile(at(`dist/assets/${name}`));
    const entry = manifest.find((item) => name.startsWith(item.file.replace(".glb", "-")));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), entry.sha256, name);
    assert.ok(bytes.length < 25 * 1024 * 1024, name); // Cloudflare's limit for one static file
  }
});
