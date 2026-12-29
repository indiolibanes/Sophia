// Bundles the experience into one self-contained HTML file that also runs from disk.
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const { outputFiles } = await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  minify: true,
  write: false,
  loader: { ".glb": "binary" },
  logLevel: "warning",
});
const script = outputFiles[0].text.replaceAll("</script", "<\\/script");
const template = await readFile("src/index.html", "utf8");
await mkdir("dist", { recursive: true });
await writeFile("dist/index.html", template.replace("/*BUNDLE*/", () => script));
