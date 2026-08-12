export type LocaleCopy = {
  locale: "en" | "es";
  htmlLang: string;
  landingPath: string;
  generatorPath: string;
  landingHeroTitle: string;
  landingPrimaryCta: string;
  landingSecondaryCta: string;
  uploadAriaLabel: string;
  invalidType: string;
  tooLarge: string;
  navigation: { home: string; openGenerator: string; english: string; spanish: string };
  package: { heading: string; files: string[] };
  editor: {
    remove: string;
    replace: string;
    generate: string;
    generating: string;
    regular: {
      scale: string;
      padding: string;
      backgroundColor: string;
      transparent: string;
    };
    dark: { heading: string; useDifferent: string; revert: string };
    apple: { heading: string; useDifferent: string; appName: string };
    manifest: {
      heading: string;
      useDifferent: string;
      name: string;
      backgroundColorHelpLabel: string;
      backgroundColorHelpText: string;
      themeColorHelpLabel: string;
    };
    output: { heading: string; basePath: string; basePathInvalid: string; version: string; versionInvalid: string; skipMetadataInjection: string };
  };
  generator: {
    title: string;
  };
  generation: {
    readyHeading: string;
    downloadAgain: string;
    readmeNote: string;
    errorInternal: string;
  };
  previews: { browserHeading: string; searchHeading: string; iosHeading: string; androidHeading: string };
  ready: { heading: string; download: string; recoveryHeading: string; manualHeading: string; copyMarkup: string; markupCopied: string; copyAiPrompt: string; aiPromptCopied: string };
};

/** Mirrors src/lib/i18n/dictionaries.ts. Kept intentionally minimal: only the copy E2E scenarios assert on. */
export const localeCopy: Record<"en" | "es", LocaleCopy> = {
  en: {
    locale: "en",
    htmlLang: "en",
    landingPath: "/",
    generatorPath: "/generator",
    landingHeroTitle: "One image in. A validated favicon package out.",
    landingPrimaryCta: "Open the generator",
    landingSecondaryCta: "See what's included",
    uploadAriaLabel: "Choose a logo file or drop one here",
    invalidType: "Choose a PNG, JPEG, or SVG file.",
    tooLarge: "Choose a file smaller than 4 MB.",
    navigation: {
      home: "FavForge home",
      openGenerator: "Open generator",
      english: "English",
      spanish: "Spanish",
    },
    package: {
      heading: "One download, everything you need",
      files: ["favicon.ico", "Browser and app icons", "A web manifest", "An integration README"],
    },
    editor: {
      remove: "Remove",
      replace: "Replace",
      generate: "Generate favicon package",
      generating: "Generating…",
      regular: {
        scale: "Scale",
        padding: "Padding",
        backgroundColor: "Regular browser icon — Background color",
        transparent: "Transparent background",
      },
      dark: { heading: "Dark-theme browser icon", useDifferent: "Use a different icon", revert: "Use the regular icon instead" },
      apple: { heading: "Apple Touch icon (iOS)", useDifferent: "Use a different icon", appName: "App name" },
      manifest: {
        heading: "Web app manifest (Android)",
        useDifferent: "Use a different icon",
        name: "App name",
        backgroundColorHelpLabel: "About background color",
        backgroundColorHelpText: "The background shown behind your app while its launch screen loads after installing.",
        themeColorHelpLabel: "About theme color",
      },
      output: {
        heading: "Output settings",
        basePath: "Favicon path",
        basePathInvalid: "Enter a path starting with /, with no spaces and no full URL.",
        version: "Version",
        versionInvalid: "Use only letters, numbers, dots, dashes, and underscores.",
        skipMetadataInjection: "Skip metadata injection",
      },
    },
    generator: {
      title: "Build your favicon package",
    },
    generation: {
      readyHeading: "Package ready",
      downloadAgain: "Download again",
      readmeNote: "See the included README.md for exact placement and manifest setup.",
      errorInternal: "Generation failed on the server. Please retry.",
    },
    previews: { browserHeading: "Browser tab", searchHeading: "Search result", iosHeading: "iOS home screen", androidHeading: "Android home screen" },
    ready: { heading: "Your favicon is ready", download: "Download favicon package", recoveryHeading: "Your package is no longer available", manualHeading: "Manual installation", copyMarkup: "Copy favicon markup", markupCopied: "Favicon markup copied.", copyAiPrompt: "Copy AI installation prompt", aiPromptCopied: "AI installation prompt copied." },
  },
  es: {
    locale: "es",
    htmlLang: "es",
    landingPath: "/es",
    generatorPath: "/es/generator",
    landingHeroTitle: "Una imagen. Un paquete de favicons validado.",
    landingPrimaryCta: "Probar el generador",
    landingSecondaryCta: "Ver qué incluye",
    uploadAriaLabel: "Elige un archivo de logo o suéltalo aquí",
    invalidType: "Elige un archivo PNG, JPEG o SVG.",
    tooLarge: "Elige un archivo de menos de 4 MB.",
    navigation: {
      home: "Inicio de FavForge",
      openGenerator: "Abrir el generador",
      english: "Inglés",
      spanish: "Español",
    },
    package: {
      heading: "Una descarga con todo lo que necesitas",
      files: ["favicon.ico", "Íconos de navegador y de app", "Un web manifest", "Un README de integración"],
    },
    editor: {
      remove: "Eliminar",
      replace: "Reemplazar",
      generate: "Generar paquete de favicons",
      generating: "Generando…",
      regular: {
        scale: "Escala",
        padding: "Margen",
        backgroundColor: "Ícono regular del navegador — Color de fondo",
        transparent: "Fondo transparente",
      },
      dark: { heading: "Ícono de navegador en tema oscuro", useDifferent: "Usar un ícono distinto", revert: "Usar el ícono regular en su lugar" },
      apple: { heading: "Ícono de Apple Touch (iOS)", useDifferent: "Usar un ícono distinto", appName: "Nombre de la app" },
      manifest: {
        heading: "Web app manifest (Android)",
        useDifferent: "Usar un ícono distinto",
        name: "Nombre de la app",
        backgroundColorHelpLabel: "Acerca del color de fondo",
        backgroundColorHelpText: "El fondo que se muestra detrás de tu app mientras carga la pantalla de inicio tras instalarla.",
        themeColorHelpLabel: "Acerca del color del tema",
      },
      output: {
        heading: "Ajustes de salida",
        basePath: "Ruta del favicon",
        basePathInvalid: "Ingresa una ruta que empiece con /, sin espacios y sin una URL completa.",
        version: "Versión",
        versionInvalid: "Usa solo letras, números, puntos, guiones y guiones bajos.",
        skipMetadataInjection: "Omitir inyección de metadatos",
      },
    },
    generator: {
      title: "Crea tu paquete de favicons",
    },
    generation: {
      readyHeading: "Paquete listo",
      downloadAgain: "Descargar de nuevo",
      readmeNote: "Consulta el README.md incluido para la ubicación exacta y la configuración del manifest.",
      errorInternal: "La generación falló en el servidor. Vuelve a intentarlo.",
    },
    previews: { browserHeading: "Pestaña del navegador", searchHeading: "Resultado de búsqueda", iosHeading: "Pantalla de inicio de iOS", androidHeading: "Pantalla de inicio de Android" },
    ready: { heading: "Tu favicon está listo", download: "Descargar paquete de favicon", recoveryHeading: "Tu paquete ya no está disponible", manualHeading: "Instalación manual", copyMarkup: "Copiar marcado de favicon", markupCopied: "Marcado de favicon copiado.", copyAiPrompt: "Copiar prompt de instalación con IA", aiPromptCopied: "Prompt de instalación con IA copiado." },
  },
};
