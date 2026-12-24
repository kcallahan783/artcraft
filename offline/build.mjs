import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
mkdirSync("dist", { recursive: true });
await build({
  absWorkingDir: process.cwd(),
  entryPoints: ["canvas.tsx"],
  outfile: "dist/canvas.js",
  bundle: true,
  minify: true,
  jsx: "automatic",
  alias: {
    "@storyteller/common": resolve("../frontend/libs/common/src/lib/assets/images/index.ts"),
    ...Object.fromEntries(["react", "react-dom", "react-konva", "konva", "zustand"]
      .map(name => [name, resolve("node_modules", name)])),
  },
  loader: { ".png": "dataurl" },
});
copyFileSync("index.html", "dist/index.html");
