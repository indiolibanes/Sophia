// Bundles the experience into one self-contained HTML file that also runs from disk.
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const { outputFiles } = await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  minify: true,
  write: false,
  loader: { ".glb": "binary", ".mp3": "binary" },
  logLevel: "warning",
});
const script = outputFiles[0].text.replaceAll("</script", "<\\/script");
const template = await readFile("src/index.html", "utf8");
await mkdir("dist", { recursive: true });
const font = (await readFile("assets/launch/RubikGlitch-Regular.ttf")).toString("base64");
const fontLicense = await readFile("assets/launch/RubikGlitch-OFL.txt", "utf8");
await writeFile("dist/index.html", template.replace("/*FONT*/", font).replace("/*FONT_LICENSE*/", () => fontLicense).replace("/*BUNDLE*/", () => script));
