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
const fontFile = async (name) => (await readFile(`assets/fonts/${name}.woff2`)).toString("base64");
const font = await fontFile("rubik-glitch");
// one face per voice of the captions; all SIL Open Font License 1.1, copyright lines kept together
const faces = [["Instrument Serif", "instrument-serif-italic", "italic"], ["Shrikhand", "shrikhand"], ["Bungee", "bungee"], ["Caveat Brush", "caveat-brush"], ["Cinzel", "cinzel"]];
const voices = (await Promise.all(faces.map(async ([family, file, style = "normal"]) => `@font-face{font-family:'${family}';font-style:${style};src:url(data:font/woff2;base64,${await fontFile(file)}) format('woff2');font-display:swap}`))).join("\n");
const notices = await Promise.all(["rubik-glitch", "instrument-serif", "shrikhand", "bungee", "caveat-brush", "cinzel"].map((name) => readFile(`assets/fonts/${name}-LICENSE.txt`, "utf8")));
const license = [...notices.slice(1).map((text) => text.split("\n")[0]), notices[0]].join("\n");
const asset = async (file, encoding = "base64") => (await readFile(`assets/letters/${file}`)).toString(encoding);
const strokes = await asset("margins-strokes.webp"), hand = await asset("hand.webp"), pen = await asset("margins-strokes.json", "utf8");
const toon = (await readFile("assets/launch/LuckiestGuy-Regular.woff2")).toString("base64");
await writeFile("dist/index.html", template.replace("/*FONT*/", font).replace("/*VOICES*/", () => voices).replace("/*FONT_LICENSE*/", () => license).replace("/*TOON*/", toon).replace("/*STROKES*/", strokes).replace("/*HAND*/", hand).replace("/*PEN*/", () => pen).replace("/*BUNDLE*/", () => script));
