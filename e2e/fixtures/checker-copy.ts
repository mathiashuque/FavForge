import { evaluateSeoFindings, type SeoEvidence } from "../../src/lib/checker/seo-rules";
import { goodEvidence, goodFacts } from "../../src/lib/checker/seo-fixtures";
import { buildReport, type CheckEvidence, type CheckReport } from "../../src/lib/checker/report";

export const CHECK_ENDPOINT = "**/api/v1/check";

export const checkerCopy = {
  en: {
    path: "/checker",
    title: "How good is your page's SEO?",
    urlLabel: "Website URL",
    submit: "Check SEO",
    submitting: "Checking…",
    checkAnother: "Check another site",
    errorUnreachable: "The website couldn't be reached. Check the address and try again.",
    errorStatus: "The page answered with an error, such as 403, 404, or 500, so it can't be scored.",
    fixFirst: "Fix first",
    descriptionMissing: "This page has no meta description. Add one of 50 to 160 characters.",
    notScored: "Not scored",
    generatorLink: "Create a favicon package",
  },
  es: {
    path: "/es/checker",
    title: "¿Qué tan bueno es el SEO de tu página?",
    urlLabel: "URL del sitio web",
    submit: "Revisar SEO",
    fixFirst: "Corrige primero",
    descriptionMissing: "Esta página no tiene meta descripción. Agrega una de 50 a 160 caracteres.",
  },
};

const noIcons: CheckEvidence = {
  requestedUrl: "https://example.com/page",
  finalUrl: "https://example.com/page",
  origin: "https://example.com",
  title: "Example Site",
  svgFavicon: { declared: false },
  png96Favicon: { declared: false },
  icoFavicon: { declared: false },
  appleTouchIcon: { declared: false },
  manifest: { declared: false },
};

const goodIcon = { found: true, reachable: true, correctSize: true };
const allIcons: CheckEvidence = {
  ...noIcons,
  svgFavicon: { declared: true, path: "/favicon.svg", image: { format: "svg", safe: true, square: true, width: 32, height: 32 } },
  icoFavicon: { declared: true, path: "/favicon.ico", frames: [16, 32, 48].map((size) => ({ width: size, height: size, bitCount: 32 })) },
  appleTouchIcon: { declared: true, path: "/apple.png", correctSize: true, image: { format: "png", width: 180, height: 180, square: true } },
  manifest: {
    declared: true, path: "/m.webmanifest", validJson: true, name: "Example", shortName: "Ex", backgroundColor: "#fff", themeColor: "#000",
    icon192: goodIcon, icon512: goodIcon, maskableIcon: { found: true, reachable: true, square: true },
  },
};

/** Built with the real rules, so the fixtures cannot drift from the report contract. */
function sampleReport(seo: SeoEvidence, icons: CheckEvidence): CheckReport {
  return buildReport(icons, evaluateSeoFindings(seo), { browser: null, search: null, ios: null, android: null });
}

export const samplePerfectReport = () => sampleReport(goodEvidence, allIcons);
export const sampleMixedReport = () => sampleReport({ ...goodEvidence, facts: { ...goodFacts, description: null } }, noIcons);
export const sampleBlockedReport = () => sampleReport({ ...goodEvidence, robotsTag: "noindex" }, allIcons);
export const sampleClientRenderedReport = () =>
  sampleReport({ ...goodEvidence, facts: { ...goodFacts, looksClientRendered: true, wordCount: 0 } }, allIcons);
