import calculatorCover from "../../public/assets/projects/calculator-cover.jpg";
import mednexaCover from "../../public/assets/projects/mednexa-cover.jpg";
import ownerPortrait from "../../public/assets/portrait.jpg";

const BUNDLED_ASSETS = {
  "./assets/projects/mednexa-cover.jpg": mednexaCover,
  "./assets/projects/calculator-cover.jpg": calculatorCover,
  "./assets/portrait.jpg": ownerPortrait,
};

/**
 * Resolves project and identity asset URLs so images render whether opened from
 * dist/index.html, dev server http://localhost:5173, or root index.html.
 */
export function resolveProjectAsset(assetPath) {
  if (!assetPath) return "";
  if (BUNDLED_ASSETS[assetPath]) {
    return BUNDLED_ASSETS[assetPath];
  }
  if (
    typeof document !== "undefined" &&
    assetPath.startsWith("./assets/") &&
    document.querySelector('script[src*="./dist/assets/"]')
  ) {
    return assetPath.replace("./assets/", "./dist/assets/");
  }
  return assetPath;
}
