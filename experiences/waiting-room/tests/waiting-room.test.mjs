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
  const source = await readFile(at("src/main.js"), "utf8");
  const start = source.indexOf("const TEXT=");
  const open = source.indexOf("{", start);
  let depth = 0, end = open;
  for (; end < source.length; end += 1) {
    if (source[end] === "{") depth += 1;
    else if (source[end] === "}" && (depth -= 1) === 0) break;
  }
  const text = new Function(`return (${source.slice(open, end + 1)});`)();
  const keys = (lang) => Object.keys(text[lang]).sort();
  assert.deepEqual(keys("en"), keys("pt"));
  assert.deepEqual(keys("it"), keys("pt"));
});

test("the build is one self-contained page within budget", async () => {
  const html = await readFile(at("dist/index.html"), "utf8");
  assert.ok(!html.includes("/*BUNDLE*/"));
  assert.ok(!/<(script|link)[^>]+(src|href)=["']https?:/i.test(html));
  assert.ok((await stat(at("dist/index.html"))).size < 10 * 1024 * 1024);
});
