import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { getEsbuildOptions, prepareStaticAssets } from "./build.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

async function startDev() {
  await prepareStaticAssets();
  const ctx = await esbuild.context(getEsbuildOptions({ isDev: true }));
  await ctx.watch();

  const port = Number(process.env.PORT || 5173);
  const server = await ctx.serve({
    servedir: distDir,
    port,
  });

  // Refresh dist/index.html when index.html or site config changes
  const watchTargets = [
    path.join(rootDir, "index.html"),
    path.join(rootDir, "src", "config", "site.js"),
  ];
  for (const target of watchTargets) {
    fs.watch(target, () => {
      prepareStaticAssets().catch((err) =>
        console.error("Failed to refresh static assets:", err)
      );
    });
  }

  console.log(`Dev server running at http://localhost:${server.port}/`);
}

startDev().catch((error) => {
  console.error("Dev server failed:", error);
  process.exit(1);
});
