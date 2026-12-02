import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { site } from "../src/config/site.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const publicDir = path.join(rootDir, "public");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildPersonJsonLd() {
  const sameAs = [
    site.contact.github,
    site.contact.linkedin,
    site.contact.instagram,
    site.contact.youtube,
    site.contact.behance,
    site.contact.dribbble,
    ...(site.contact.otherLinks || []).map((item) =>
      typeof item === "string" ? item : item?.url
    ),
  ].filter(Boolean);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.identity.fullName,
    alternateName: site.identity.displayName,
    jobTitle: site.identity.profession,
    description: site.identity.intro,
    url: site.websiteUrl,
  };

  if (site.identity.location) {
    schema.homeLocation = {
      "@type": "Place",
      name: site.identity.location,
    };
  }
  if (site.contact.email) {
    schema.email = `mailto:${site.contact.email}`;
  }
  if (sameAs.length > 0) {
    schema.sameAs = sameAs;
  }
  return JSON.stringify(schema);
}

function renderHeadMetadata() {
  const title = `${site.identity.fullName} | ${site.identity.profession}`;
  const description = site.identity.intro || site.identity.about || "";
  const canonical = site.websiteUrl || "";
  const favicon = site.identity.favicon || "./assets/favicon.svg";
  const jsonLd = buildPersonJsonLd();

  return [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}" />` : "",
    `<link rel="icon" type="image/svg+xml" href="${escapeHtml(favicon)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    canonical
      ? `<meta property="og:url" content="${escapeHtml(canonical)}" />`
      : "",
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ]
    .filter(Boolean)
    .join("\n    ");
}

async function copyDir(src, dest) {
  try {
    await fs.access(src);
  } catch {
    return;
  }
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

export async function prepareStaticAssets() {
  await fs.mkdir(distDir, { recursive: true });
  await copyDir(publicDir, distDir);

  const template = await fs.readFile(path.join(rootDir, "index.html"), "utf8");
  const headMeta = renderHeadMetadata();
  const renderedHtml = template
    .replace(
      /<!-- DYNAMIC_META_START -->[\s\S]*?<!-- DYNAMIC_META_END -->/,
      `<!-- DYNAMIC_META_START -->\n    ${headMeta}\n    <!-- DYNAMIC_META_END -->`
    )
    .replaceAll("./dist/assets/", "./assets/")
    .replaceAll("./public/assets/", "./assets/");
  await fs.writeFile(path.join(distDir, "index.html"), renderedHtml, "utf8");
}

export function getEsbuildOptions({ isDev = false } = {}) {
  return {
    entryPoints: [path.join(rootDir, "src", "main.jsx")],
    bundle: true,
    format: "iife",
    jsx: "automatic",
    outdir: path.join(distDir, "assets"),
    entryNames: "main",
    minify: !isDev,
    sourcemap: isDev ? "inline" : false,
    loader: {
      ".svg": "dataurl",
      ".webp": "dataurl",
      ".png": "dataurl",
      ".jpg": "dataurl",
      ".jpeg": "dataurl",
    },
    define: {
      "process.env.NODE_ENV": JSON.stringify(
        isDev ? "development" : "production"
      ),
    },
  };
}

export async function buildSite() {
  await fs.rm(distDir, { recursive: true, force: true });
  await prepareStaticAssets();
  await esbuild.build(getEsbuildOptions({ isDev: false }));
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  buildSite()
    .then(() => {
      console.log("Build completed successfully -> dist/");
    })
    .catch((error) => {
      console.error("Build failed:", error);
      process.exit(1);
    });
}
