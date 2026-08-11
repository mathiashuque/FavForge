export const CHECK_ENDPOINT = "**/api/v1/check";

export const checkerCopy = {
  en: {
    path: "/checker",
    title: "Is your favicon actually working?",
    urlLabel: "Website URL",
    submit: "Check favicon",
    submitting: "Checking…",
    checkAnother: "Check another site",
    perfectHeading: "Your favicon is perfect!",
    needsAttentionHeading: "Your favicon needs attention",
    errorUnreachable: "The website couldn't be reached. Check the address and try again.",
    categoryClassic: "Classic and SVG favicon",
    showDetails: "Show details",
    showLess: "Show less",
  },
  es: {
    path: "/es/checker",
    title: "¿Tu favicon realmente funciona?",
    urlLabel: "URL del sitio web",
    submit: "Revisar favicon",
  },
};

export function samplePerfectReport(url: string) {
  return {
    version: 1,
    requestedUrl: url,
    finalUrl: url,
    origin: new URL(url).origin,
    title: "Example Site",
    findings: [
      { id: "svg-ok", category: "classic", severity: "pass", messageKey: "svgOk", evidence: "/favicon.svg" },
      { id: "png96-ok", category: "classic", severity: "pass", messageKey: "png96Ok", evidence: "/favicon-96.png" },
      { id: "ico-ok", category: "classic", severity: "pass", messageKey: "icoOk", evidence: "/favicon.ico" },
      { id: "search-ready", category: "search", severity: "pass", messageKey: "searchReady" },
      { id: "apple-ok", category: "apple", severity: "pass", messageKey: "appleOk" },
      { id: "manifest-ok", category: "manifest", severity: "pass", messageKey: "manifestOk", evidence: "/manifest.webmanifest" },
      { id: "manifest-fields-ok", category: "manifest", severity: "pass", messageKey: "manifestFieldsOk" },
      { id: "manifest-icon192-ok", category: "manifest", severity: "pass", messageKey: "manifest192Ok" },
      { id: "manifest-icon512-ok", category: "manifest", severity: "pass", messageKey: "manifest512Ok" },
      { id: "manifest-maskable-ok", category: "manifest", severity: "pass", messageKey: "manifestMaskableOk" },
    ],
    summary: { status: "perfect", passCount: 10, warningCount: 0, failCount: 0, infoCount: 0 },
    previews: { browser: null, search: null, ios: null, android: null },
  };
}

export function sampleNeedsAttentionReport(url: string) {
  return {
    version: 1,
    requestedUrl: url,
    finalUrl: url,
    origin: new URL(url).origin,
    title: "Example Site",
    findings: [
      { id: "svg-not-declared", category: "classic", severity: "info", messageKey: "svgNotDeclared" },
      { id: "ico-missing", category: "classic", severity: "warning", messageKey: "icoMissing" },
      { id: "search-not-ready", category: "search", severity: "warning", messageKey: "searchNotReady" },
      { id: "apple-missing", category: "apple", severity: "warning", messageKey: "appleMissing" },
      { id: "manifest-missing", category: "manifest", severity: "warning", messageKey: "manifestMissing" },
    ],
    summary: { status: "needs-attention", passCount: 0, warningCount: 4, failCount: 0, infoCount: 1 },
    previews: { browser: null, search: null, ios: null, android: null },
  };
}
