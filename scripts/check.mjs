import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "../src/config/site.js";
import { projects } from "../src/data/projects.js";
import { buildSite } from "./build.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Check failed: ${message}`);
  }
}

async function fileExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function runChecks() {
  assert(Boolean(site.identity.fullName), "identity.fullName must be set");
  assert(Boolean(site.identity.displayName), "identity.displayName must be set");
  assert(Boolean(site.contact.email), "contact.email must be set");
  assert(Array.isArray(projects) && projects.length > 0, "projects must be non-empty");

  for (const project of projects) {
    assert(Boolean(project.id && project.title), "Each project needs id and title");
    if (project.coverImage && project.coverImage.startsWith("./")) {
      const assetPath = path.join(
        rootDir,
        "public",
        project.coverImage.slice(2)
      );
      assert(
        await fileExists(assetPath),
        `Missing project cover asset: ${project.coverImage}`
      );
    }
  }

  await buildSite();

  const distFiles = [
    path.join(distDir, "index.html"),
    path.join(distDir, "assets", "main.js"),
    path.join(distDir, "assets", "main.css"),
    path.join(distDir, "assets", "favicon.svg"),
  ];

  for (const file of distFiles) {
    assert(await fileExists(file), `Missing build output: ${path.relative(rootDir, file)}`);
  }

  const html = await fs.readFile(path.join(distDir, "index.html"), "utf8");
  const jsBundle = await fs.readFile(path.join(distDir, "assets", "main.js"), "utf8");

  assert(html.includes(site.identity.fullName), "index.html missing owner fullName");
  assert(html.includes(site.websiteUrl), "index.html missing canonical websiteUrl");
  assert(!html.toLowerCase().includes("touquir"), "index.html must not contain reference owner name");
  assert(
    !jsBundle.toLowerCase().includes("touquir"),
    "main.js bundle must not contain reference owner name"
  );

  console.log("All build and content integrity checks passed.");
}

runChecks().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
