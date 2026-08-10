export type LocaleCopy = {
  locale: "en" | "es";
  htmlLang: string;
  heroTitle: string;
  uploadAriaLabel: string;
  invalidType: string;
  tooLarge: string;
  editor: {
    remove: string;
    replace: string;
    scale: string;
    padding: string;
    backgroundColor: string;
    transparent: string;
    generate: string;
    generating: string;
  };
  generation: {
    readyHeading: string;
    downloadAgain: string;
    readmeNote: string;
    errorInternal: string;
  };
};

/** Mirrors src/lib/i18n/dictionaries.ts. Kept intentionally minimal: only the copy E2E scenarios assert on. */
export const localeCopy: Record<"en" | "es", LocaleCopy> = {
  en: {
    locale: "en",
    htmlLang: "en",
    heroTitle: "Forge the perfect favicon.",
    uploadAriaLabel: "Choose a logo file or drop one here",
    invalidType: "Choose a PNG, JPEG, or SVG file.",
    tooLarge: "Choose a file smaller than 4 MB.",
    editor: {
      remove: "Remove",
      replace: "Replace",
      scale: "Scale",
      padding: "Padding",
      backgroundColor: "Background color",
      transparent: "Transparent background",
      generate: "Generate favicon package",
      generating: "Generating…",
    },
    generation: {
      readyHeading: "Package ready",
      downloadAgain: "Download again",
      readmeNote: "See the included README.md for exact placement and manifest setup.",
      errorInternal: "Generation failed on the server. Please retry.",
    },
  },
  es: {
    locale: "es",
    htmlLang: "es",
    heroTitle: "Forja el favicon perfecto.",
    uploadAriaLabel: "Elige un archivo de logo o suéltalo aquí",
    invalidType: "Elige un archivo PNG, JPEG o SVG.",
    tooLarge: "Elige un archivo de menos de 4 MB.",
    editor: {
      remove: "Eliminar",
      replace: "Reemplazar",
      scale: "Escala",
      padding: "Margen",
      backgroundColor: "Color de fondo",
      transparent: "Fondo transparente",
      generate: "Generar paquete de favicons",
      generating: "Generando…",
    },
    generation: {
      readyHeading: "Paquete listo",
      downloadAgain: "Descargar de nuevo",
      readmeNote: "Consulta el README.md incluido para la ubicación exacta y la configuración del manifest.",
      errorInternal: "La generación falló en el servidor. Vuelve a intentarlo.",
    },
  },
};
