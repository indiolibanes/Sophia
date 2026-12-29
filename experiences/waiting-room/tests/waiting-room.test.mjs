import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { test } from "node:test";

const at = (path) => new URL(`../${path}`, import.meta.url);

test("delivery models match the manifest", async () => {
  const manifest = JSON.parse(await readFile(at("assets/manifest.json"), "utf8"));
  assert.equal(manifest.length, 3);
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

test("the build is one self-contained page within budget", async () => {
  const html = await readFile(at("dist/index.html"), "utf8");
  assert.ok(!html.includes("/*BUNDLE*/"));
  assert.ok(!html.includes("/*FONT*/"));
  assert.ok(!html.includes("/*FONT_LICENSE*/"));
  assert.match(html, /font-family:\x27Rubik Glitch\x27/);
  assert.match(html, /SIL OPEN FONT LICENSE Version 1\.1/);
  assert.ok(!html.includes("Roguepunk"));
  assert.ok(!/<(script|link)[^>]+(src|href)=["']https?:/i.test(html));
  assert.ok((await stat(at("dist/index.html"))).size < 10 * 1024 * 1024);
});
