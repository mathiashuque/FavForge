import type { Locale } from "@/lib/i18n/config";

type CapabilityItem = { title: string; description: string };

type RoleIconCopy = {
  heading: string;
  description: string;
  inherit: string;
  useDifferent: string;
  chooseFile: string;
  revert: string;
  scale: string;
  padding: string;
  background: string;
  backgroundColor: string;
};

export type Dictionary = {
  navigation: {
    home: string;
    primary: string;
    features: string;
    package: string;
    openGenerator: string;
    checkFavicon: string;
    language: string;
    english: string;
    spanish: string;
    skipToContent: string;
  };
  footer: { description: string };
  landing: {
    metadata: { title: string; description: string };
    hero: {
      eyebrow: string;
      title: string;
      description: string;
      primaryCta: string;
      secondaryCta: string;
    };
    capabilities: {
      heading: string;
      items: [CapabilityItem, CapabilityItem, CapabilityItem];
    };
    package: {
      heading: string;
      description: string;
      files: [string, string, string, string];
      cta: string;
    };
    finalCta: {
      heading: string;
      description: string;
      cta: string;
    };
  };
  generator: {
    metadata: { title: string; description: string };
    eyebrow: string;
    title: string;
    description: string;
  };
  upload: {
    ariaLabel: string;
    idleTitle: string;
    draggingTitle: string;
    chooseFile: string;
    formats: string;
    invalidType: string;
    tooLarge: string;
  };
  editor: {
    sectionLabel: string;
    generate: string;
    generating: string;
    exportNote: string;
    liveOutput: string;
    previews: string;
    remove: string;
    removeFile: string;
    replace: string;
    selectedLogo: string;
    regular: {
      heading: string;
      description: string;
      controlsLabel: string;
      sourceLabel: string;
      scale: string;
      padding: string;
      background: string;
      backgroundColor: string;
      transparent: string;
    };
    dark: RoleIconCopy & { transparent: string };
    apple: RoleIconCopy & { opaqueNote: string; appName: string; appNameHelp: string; appNameInvalid: string };
    manifest: RoleIconCopy & {
      transparent: string;
      maskableNote: string;
      name: string;
      nameInvalid: string;
      shortName: string;
      shortNameHelp: string;
      shortNameInvalid: string;
      manifestBackgroundColor: string;
      backgroundColorHelpLabel: string;
      backgroundColorHelpText: string;
      themeColor: string;
      themeColorHelpLabel: string;
      themeColorHelpText: string;
    };
    output: {
      heading: string;
      basePath: string;
      basePathHelp: string;
      basePathInvalid: string;
      version: string;
      versionHelp: string;
      versionInvalid: string;
      skipMetadataInjection: string;
      skipMetadataInjectionHelp: string;
    };
  };
  generation: {
    pendingAnnouncement: string;
    readyHeading: string;
    downloadAgain: string;
    filesHeading: string;
    readmeNote: string;
    errors: {
      FILE_TOO_LARGE: string;
      UNSUPPORTED_IMAGE_TYPE: string;
      UNPROCESSABLE_IMAGE: string;
      OUTPUT_TOO_LARGE: string;
      INTERNAL_ERROR: string;
      INVALID_SETTINGS: string;
      STORAGE_UNAVAILABLE: string;
      STORAGE_FAILED: string;
      RATE_LIMITED: string;
      storage: string;
      genericApi: string;
      network: string;
      invalidResponse: string;
    };
  };
  ready: { metadata: { title: string; description: string }; loading: string; heading: string; description: string; download: string; downloading: string; downloadError: string; startAnother: string; recoveryHeading: string; recoveryDescription: string; manualHeading: string; manualSteps: [string, string, string, string]; markupNote: string; copyMarkup: string; markupCopied: string; markupCopyError: string; platformNote: string; expiryNote: string; expiresSoon: string; copyAiPrompt: string; aiPromptCopied: string; aiPromptCopyError: string };
  previews: {
    browserTab: string;
    siteTitle: string;
    searchResult: string;
    preview: string;
    domain: string;
    searchDescription: string;
    lightSurface: string;
    darkSurface: string;
    mobileIcon: string;
    shapeLabel: string;
    rounded: string;
    circle: string;
    square: string;
    appName: string;
    maskDescription: string;
    mobileArtworkAlt: string;
    ios: { heading: string; homeLabel: string; artworkAlt: string };
    android: { heading: string; homeLabel: string; maskableLabel: string; safeArea: string; artworkAlt: string };
  };
  checker: {
    metadata: { title: string; description: string };
    eyebrow: string;
    title: string;
    description: string;
    form: {
      urlLabel: string;
      urlPlaceholder: string;
      urlHelp: string;
      urlInvalid: string;
      submit: string;
      submitting: string;
    };
    whatWeCheck: {
      heading: string;
      items: [CapabilityItem, CapabilityItem, CapabilityItem, CapabilityItem];
    };
    pendingAnnouncement: string;
    errors: {
      INVALID_URL: string;
      BLOCKED_DESTINATION: string;
      UNREACHABLE_TARGET: string;
      FETCH_TIMEOUT: string;
      RESPONSE_TOO_LARGE: string;
      RATE_LIMITED: string;
      INTERNAL_ERROR: string;
      network: string;
      invalidResponse: string;
    };
    result: {
      summaryHeading: { perfect: string; "needs-attention": string; incomplete: string };
      summaryDescription: { perfect: string; "needs-attention": string; incomplete: string };
      checkAnother: string;
      showDetails: string;
      showLess: string;
      categories: { classic: string; search: string; apple: string; manifest: string };
      severity: { pass: string; warning: string; fail: string; info: string };
      findings: Record<string, string>;
      previews: { heading: string; browser: string; search: string; ios: string; android: string; noPreview: string; disclaimer: string };
    };
  };
};

const dictionaries: Record<Locale, Dictionary> = {
  en: {
    navigation: {
      home: "FavForge home",
      primary: "Primary navigation",
      features: "Features",
      package: "Package",
      openGenerator: "Open generator",
      checkFavicon: "Check a site",
      language: "Language",
      english: "English",
      spanish: "Spanish",
      skipToContent: "Skip to content",
    },
    footer: {
      description: "FavForge is a developer-focused portfolio project for previewing and generating favicon packages.",
    },
    landing: {
      metadata: {
        title: "FavForge — Favicon generator for developers",
        description: "Turn one PNG, JPEG, or SVG into a previewed, validated favicon package for your web app, ready to download and drop into your project.",
      },
      hero: {
        eyebrow: "Favicon workspace",
        title: "One image in. A validated favicon package out.",
        description: "FavForge previews your logo across browser tabs, search results, and mobile home screens, then generates a complete, framework-ready package you can download in a couple of minutes.",
        primaryCta: "Open the generator",
        secondaryCta: "See what's included",
      },
      capabilities: {
        heading: "What FavForge handles for you",
        items: [
          {
            title: "Preview everywhere it matters",
            description: "Check how your artwork reads in a browser tab, a search result, and as a rounded, circular, or square mobile icon, before you export anything.",
          },
          {
            title: "Fine-tune without guesswork",
            description: "Adjust scale, padding, background color, and transparency, and watch every preview update instantly.",
          },
          {
            title: "Generate a real package",
            description: "Your source image is rendered server-side into a validated, ready-to-ship ZIP: ICO, PNG icons, a manifest, and setup instructions.",
          },
        ],
      },
      package: {
        heading: "One download, everything you need",
        description: "Every generated package includes the files a modern site actually needs, plus the exact steps to install them.",
        files: ["favicon.ico", "Browser and app icons", "A web manifest", "An integration README"],
        cta: "Try it in the generator",
      },
      finalCta: {
        heading: "Ready to forge your favicon?",
        description: "Upload one image and leave with a complete, framework-ready package in a couple of minutes.",
        cta: "Go to the generator",
      },
    },
    generator: {
      metadata: {
        title: "FavForge Generator — Build your favicon package",
        description: "Upload a PNG, JPEG, or SVG, customize scale and background, then generate a validated universal favicon package.",
      },
      eyebrow: "Favicon generator",
      title: "Build your favicon package",
      description: "Upload one image, fine-tune it, and generate a complete, framework-ready package.",
    },
    upload: {
      ariaLabel: "Choose a logo file or drop one here",
      idleTitle: "Drop your logo here",
      draggingTitle: "Drop it to get started",
      chooseFile: "or choose a file",
      formats: "PNG, JPEG or SVG, up to 4 MB",
      invalidType: "Choose a PNG, JPEG, or SVG file.",
      tooLarge: "Choose a file smaller than 4 MB.",
    },
    editor: {
      sectionLabel: "Favicon editor",
      generate: "Generate favicon package",
      generating: "Generating…",
      exportNote: "Generates a complete, framework-matched package with icons, a web manifest, and setup guidance.",
      liveOutput: "Live output",
      previews: "Previews",
      remove: "Remove",
      removeFile: "Remove {filename}",
      replace: "Replace",
      selectedLogo: "Selected logo",
      regular: {
        heading: "Regular browser icon",
        description: "The default icon FavForge uses almost everywhere, unless you configure a dedicated variant below.",
        controlsLabel: "Controls",
        sourceLabel: "Source artwork",
        scale: "Scale",
        padding: "Padding",
        background: "Background",
        backgroundColor: "Background color",
        transparent: "Transparent background",
      },
      dark: {
        heading: "Dark-theme browser icon",
        description: "Optional. Shown on dark browser tabs and dark search results instead of the regular icon.",
        inherit: "Use the regular icon",
        useDifferent: "Use a different icon",
        chooseFile: "Choose file",
        revert: "Use the regular icon instead",
        scale: "Scale",
        padding: "Padding",
        background: "Background",
        backgroundColor: "Background color",
        transparent: "Transparent background",
      },
      apple: {
        heading: "Apple Touch icon (iOS)",
        description: "Used when someone adds your site to an iPhone or iPad home screen.",
        inherit: "Use the regular icon",
        useDifferent: "Use a different icon",
        chooseFile: "Choose file",
        revert: "Use the regular icon instead",
        scale: "Scale",
        padding: "Padding",
        background: "Background",
        backgroundColor: "Background color",
        opaqueNote: "Always rendered with an opaque background — iOS does not reliably support transparency here.",
        appName: "App name",
        appNameHelp: "Optional. Leave blank and iOS will use your page title on the home screen.",
        appNameInvalid: "Enter a shorter name, or leave this field blank.",
      },
      manifest: {
        heading: "Web app manifest (Android)",
        description: "Used when someone installs your site from Android or another platform that reads a web app manifest.",
        inherit: "Use the regular icon",
        useDifferent: "Use a different icon",
        chooseFile: "Choose file",
        revert: "Use the regular icon instead",
        scale: "Scale",
        padding: "Padding",
        background: "Background",
        backgroundColor: "Background color",
        transparent: "Transparent background",
        maskableNote: "The maskable variant always renders with an opaque, safe-area background, regardless of this setting.",
        name: "App name",
        nameInvalid: "Enter an app name.",
        shortName: "Short name",
        shortNameHelp: "Optional. Leave blank to reuse the app name.",
        shortNameInvalid: "Enter a shorter name, or leave this field blank.",
        manifestBackgroundColor: "Manifest background color",
        backgroundColorHelpLabel: "About background color",
        backgroundColorHelpText: "The background shown behind your app while its launch screen loads after installing. It does not change your icon artwork, and exact appearance varies by browser and platform.",
        themeColor: "Theme color",
        themeColorHelpLabel: "About theme color",
        themeColorHelpText: "A color some browsers and platforms may use for surrounding UI, such as the address bar or app chrome. Exact appearance varies by browser and platform.",
      },
      output: {
        heading: "Output settings",
        basePath: "Favicon path",
        basePathHelp: "Must be relative to your site's root. For example, if your favicon files will be hosted at https://example.com/my-favicon/favicon.ico, enter /my-favicon/.",
        basePathInvalid: "Enter a path starting with /, with no spaces and no full URL.",
        version: "Version",
        versionHelp: "Optional. If you're updating an existing favicon, set a version so browsers fetch the new files instead of a cached copy. Letters, numbers, dots, dashes, and underscores only.",
        versionInvalid: "Use only letters, numbers, dots, dashes, and underscores.",
        skipMetadataInjection: "Skip metadata injection",
        skipMetadataInjectionHelp: "By default, generated images include a small embedded tag noting they were created by FavForge — the same convention used by image editors like Photoshop and GIMP. Turn this on to omit it.",
      },
    },
    generation: {
      pendingAnnouncement: "Generating your favicon package…",
      readyHeading: "Package ready",
      downloadAgain: "Download again",
      filesHeading: "Included files",
      readmeNote: "See the included README.md for exact placement and manifest setup.",
      errors: {
        FILE_TOO_LARGE: "Your source images exceed the 4 MB total upload limit.",
        UNSUPPORTED_IMAGE_TYPE: "Use a PNG, JPEG, or SVG source image.",
        UNPROCESSABLE_IMAGE: "One of your images could not be processed safely. Try another source.",
        OUTPUT_TOO_LARGE: "The resulting package exceeded the supported download size. Try simpler artwork or another source.",
        INTERNAL_ERROR: "Generation failed on the server. Please retry.",
        INVALID_SETTINGS: "Some of your settings were invalid. Review the highlighted fields and try again.",
        STORAGE_UNAVAILABLE: "Favicon storage is temporarily unavailable. Please try again shortly.",
        STORAGE_FAILED: "FavForge could not store the generated package. Please retry.",
        RATE_LIMITED: "Too many packages were requested. Wait a moment and try again.",
        storage: "FavForge could not save this package in your browser. Please retry.",
        genericApi: "The generation request was invalid. Review your source and settings.",
        network: "FavForge could not reach the generation service. Check your connection and retry.",
        invalidResponse: "FavForge received an invalid response. Please retry.",
      },
    },
    ready: { metadata: { title: "Your favicon is ready — FavForge", description: "Download your favicon package with universal installation guidance." }, loading: "Loading your favicon package…", heading: "Your favicon is ready", description: "Download the package, then follow one guide that adapts to your project.", download: "Download favicon package", downloading: "Downloading package…", downloadError: "The package could not be downloaded. Try again before the links expire.", startAnother: "Start another favicon", recoveryHeading: "Your package is no longer available", recoveryDescription: "This temporary browser-local result may have expired. Generate a new package to continue.", manualHeading: "Manual installation", manualSteps: ["Download the favicon package.", "Extract its generated assets into your website's publicly served asset directory (PUBLIC_FOLDER), preserving every relative path, especially web-app-manifest/ and site.webmanifest.", "Find the one shared document head or metadata integration point for the site. Inspect existing favicon declarations, then add or merge the generated declarations once; never duplicate them per page or blindly replace metadata.", "Deploy and verify the real website. Browser caches and platform behavior can take time to update."], markupNote: "This universal markup is a reference. Projects with a metadata API should express the same declarations through their established mechanism.", copyMarkup: "Copy favicon markup", markupCopied: "Favicon markup copied.", markupCopyError: "Couldn’t copy the favicon markup. Select and copy it manually.", platformNote: "Favicon behavior varies by browser; verify the deployed site.", expiryNote: "These download links expire one hour after generation.", expiresSoon: "These links expire in about {minutes} minute(s).", copyAiPrompt: "Copy AI installation prompt", aiPromptCopied: "AI installation prompt copied.", aiPromptCopyError: "Couldn’t copy the prompt. Select and copy it manually." },
    previews: {
      browserTab: "Browser tab",
      siteTitle: "My awesome website",
      searchResult: "Search result",
      preview: "Preview",
      domain: "example.com",
      searchDescription: "This is how your website favicon could appear in a search result.",
      lightSurface: "Light",
      darkSurface: "Dark",
      mobileIcon: "Mobile icon",
      shapeLabel: "Icon shape",
      rounded: "Rounded",
      circle: "Circle",
      square: "Square",
      appName: "My website",
      maskDescription: "See how the artwork responds to common icon masks.",
      mobileArtworkAlt: "Uploaded logo mobile icon preview",
      ios: {
        heading: "iOS home screen",
        homeLabel: "Added to Home Screen",
        artworkAlt: "Apple Touch icon preview",
      },
      android: {
        heading: "Android home screen",
        homeLabel: "Installed app",
        maskableLabel: "Maskable safe area",
        safeArea: "Content outside the circle may be cropped by some launchers.",
        artworkAlt: "Web app manifest icon preview",
      },
    },
    checker: {
      metadata: {
        title: "FavForge — Favicon checker",
        description: "Enter your website's URL and get an evidence-based report on your favicon files, search readiness, Apple Touch icon, and web app manifest.",
      },
      eyebrow: "Favicon checker",
      title: "Is your favicon actually working?",
      description: "Enter a public website URL and FavForge will fetch its page, favicon files, and manifest to report exactly what's declared, reachable, and correctly sized.",
      form: {
        urlLabel: "Website URL",
        urlPlaceholder: "https://example.com",
        urlHelp: "Enter a public website address. We only check what your page and manifest already declare.",
        urlInvalid: "Enter a website address starting with https:// or http://.",
        submit: "Check favicon",
        submitting: "Checking…",
      },
      whatWeCheck: {
        heading: "What we check",
        items: [
          {
            title: "Favicon files and formats",
            description: "Whether an SVG favicon, a 96×96 PNG, and a classic .ico with 16, 32, and 48 pixel frames are declared, reachable, and correctly sized.",
          },
          {
            title: "Search-result readiness",
            description: "Whether your page links a square icon search engines can plausibly use — this is not a guarantee Google will display it.",
          },
          {
            title: "iOS home screen icon",
            description: "Whether an apple-touch-icon is declared at 180×180, so your site looks right when added to an iPhone or iPad home screen.",
          },
          {
            title: "Android and web app manifest",
            description: "Whether your manifest is valid and declares 192×192, 512×512, and maskable icons so installed shortcuts render correctly.",
          },
        ],
      },
      pendingAnnouncement: "Checking the site's favicon setup…",
      errors: {
        INVALID_URL: "Enter a valid website address starting with https:// or http://.",
        BLOCKED_DESTINATION: "That address can't be checked. Enter a public website URL.",
        UNREACHABLE_TARGET: "The website couldn't be reached. Check the address and try again.",
        FETCH_TIMEOUT: "The check took too long and timed out. Try again in a moment.",
        RESPONSE_TOO_LARGE: "One of the site's responses was too large to check.",
        RATE_LIMITED: "Too many checks were requested. Wait a moment and try again.",
        INTERNAL_ERROR: "The check failed on our end. Please retry.",
        network: "Couldn't reach FavForge. Check your connection and try again.",
        invalidResponse: "Received an unexpected response. Please retry.",
      },
      result: {
        summaryHeading: {
          perfect: "Your favicon is perfect!",
          "needs-attention": "Your favicon needs attention",
          incomplete: "Your favicon setup is incomplete",
        },
        summaryDescription: {
          perfect: "Every required check passed with no warnings. Remember: browser, search, and OS behavior can still vary.",
          "needs-attention": "The required checks passed, but some recommended icons are missing or need fixing.",
          incomplete: "One or more required favicon files are missing or unreachable.",
        },
        checkAnother: "Check another site",
        showDetails: "Show details",
        showLess: "Show less",
        categories: {
          classic: "Classic and SVG favicon",
          search: "Search readiness",
          apple: "Apple Touch icon",
          manifest: "Web app manifest",
        },
        severity: { pass: "Pass", warning: "Warning", fail: "Fail", info: "Info" },
        findings: {
          svgNotDeclared: "No SVG favicon is declared.",
          svgUnreachable: "The declared SVG favicon could not be reached.",
          svgMalformed: "The declared SVG favicon could not be read safely.",
          svgNotSquare: "The SVG favicon isn't square.",
          svgOk: "The SVG favicon is declared and square.",
          png96Unreachable: "The declared 96×96 PNG favicon could not be reached.",
          png96Malformed: "The declared 96×96 PNG favicon could not be decoded.",
          png96WrongSize: "The 96×96 PNG favicon isn't exactly 96×96.",
          png96Ok: "The 96×96 PNG favicon is reachable and correctly sized.",
          icoMissing: "No favicon.ico was found at the site root.",
          icoUnreachable: "The favicon.ico file could not be reached.",
          icoMalformed: "The favicon.ico file could not be parsed.",
          icoMissingFrames: "The favicon.ico is missing frames at size(s): {sizes}.",
          icoOk: "favicon.ico includes 16×16, 32×32, and 48×48 frames.",
          searchReady: "A usable square icon is available for search results.",
          searchNotReady: "No likely search-result favicon candidate was found.",
          appleMissing: "No apple-touch-icon is declared.",
          appleUnreachable: "The declared apple-touch-icon could not be reached.",
          appleMalformed: "The declared apple-touch-icon could not be decoded.",
          appleNotSquare: "The apple-touch-icon isn't square.",
          appleWrongSize: "The apple-touch-icon isn't exactly 180×180.",
          appleOk: "The apple-touch-icon is declared, square, and 180×180.",
          appleTitle: "The page title \"{title}\" would likely be used as the iOS home-screen label.",
          manifestMissing: "No web app manifest is declared.",
          manifestUnreachable: "The declared manifest could not be reached.",
          manifestInvalid: "The manifest could not be parsed as valid JSON.",
          manifestOk: "The web app manifest is reachable and valid.",
          manifestFieldsMissing: "The manifest is missing: {fields}.",
          manifestFieldsOk: "The manifest has a name, short name, background color, and theme color.",
          manifest192Missing: "The manifest has no 192×192 icon.",
          manifest192Unreachable: "The manifest's 192×192 icon could not be reached.",
          manifest192WrongSize: "The manifest's 192×192 icon isn't correctly sized.",
          manifest192Ok: "The manifest has a working 192×192 icon.",
          manifest512Missing: "The manifest has no 512×512 icon.",
          manifest512Unreachable: "The manifest's 512×512 icon could not be reached.",
          manifest512WrongSize: "The manifest's 512×512 icon isn't correctly sized.",
          manifest512Ok: "The manifest has a working 512×512 icon.",
          manifestMaskableMissing: "No maskable icon was found — optional, but recommended for Android.",
          manifestMaskableInvalid: "The maskable icon couldn't be reached or isn't square.",
          manifestMaskableOk: "The manifest has a working maskable icon.",
        },
        previews: {
          heading: "Previews",
          browser: "Browser tab",
          search: "Search result",
          ios: "iOS home screen",
          android: "Android home screen",
          noPreview: "No preview available",
          disclaimer: "These are approximate previews, not pixel-perfect browser, search, or OS replicas.",
        },
      },
    },
  },
  es: {
    navigation: {
      home: "Inicio de FavForge",
      primary: "Navegación principal",
      features: "Funciones",
      package: "Paquete",
      openGenerator: "Abrir el generador",
      checkFavicon: "Revisar un sitio",
      language: "Idioma",
      english: "Inglés",
      spanish: "Español",
      skipToContent: "Saltar al contenido",
    },
    footer: {
      description: "FavForge es un proyecto de portafolio para desarrolladores enfocado en previsualizar y generar paquetes de favicons.",
    },
    landing: {
      metadata: {
        title: "FavForge — Generador de favicons para desarrolladores",
        description: "Convierte una imagen PNG, JPEG o SVG en un paquete de favicons previsualizado y validado para tu aplicación web, listo para descargar e instalar en tu proyecto.",
      },
      hero: {
        eyebrow: "Espacio de trabajo",
        title: "Una imagen. Un paquete de favicons validado.",
        description: "FavForge previsualiza tu logo en pestañas del navegador, resultados de búsqueda y pantallas de inicio móviles, y luego genera un paquete completo y listo para tu framework que puedes descargar en un par de minutos.",
        primaryCta: "Probar el generador",
        secondaryCta: "Ver qué incluye",
      },
      capabilities: {
        heading: "Lo que FavForge resuelve por ti",
        items: [
          {
            title: "Previsualiza donde importa",
            description: "Comprueba cómo se ve tu imagen en una pestaña del navegador, un resultado de búsqueda y como ícono móvil redondeado, circular o cuadrado, antes de exportar nada.",
          },
          {
            title: "Ajusta sin adivinar",
            description: "Modifica la escala, el margen, el color de fondo y la transparencia, y observa cómo cada vista previa se actualiza al instante.",
          },
          {
            title: "Genera un paquete real",
            description: "Tu imagen de origen se procesa en el servidor para producir un ZIP validado y listo para publicar: ICO, íconos PNG, un manifest e instrucciones de instalación.",
          },
        ],
      },
      package: {
        heading: "Una descarga con todo lo que necesitas",
        description: "Cada paquete generado incluye los archivos que un sitio moderno necesita, además de los pasos exactos para instalarlos.",
        files: ["favicon.ico", "Íconos de navegador y de app", "Un web manifest", "Un README de integración"],
        cta: "Pruébalo en el generador",
      },
      finalCta: {
        heading: "¿Listo para forjar tu favicon?",
        description: "Sube una imagen y obtén un paquete completo y listo para tu framework en un par de minutos.",
        cta: "Ir al generador",
      },
    },
    generator: {
      metadata: {
        title: "Generador de FavForge — Crea tu paquete de favicons",
        description: "Sube un PNG, JPEG o SVG, ajusta la escala y el fondo, y luego genera un paquete universal de favicons validado.",
      },
      eyebrow: "Generador de favicons",
      title: "Crea tu paquete de favicons",
      description: "Sube una imagen, ajústala y genera un paquete completo listo para tu framework.",
    },
    upload: {
      ariaLabel: "Elige un archivo de logo o suéltalo aquí",
      idleTitle: "Suelta tu logo aquí",
      draggingTitle: "Suéltalo para comenzar",
      chooseFile: "o elige un archivo",
      formats: "PNG, JPEG o SVG, hasta 4 MB",
      invalidType: "Elige un archivo PNG, JPEG o SVG.",
      tooLarge: "Elige un archivo de menos de 4 MB.",
    },
    editor: {
      sectionLabel: "Editor de favicon",
      generate: "Generar paquete de favicons",
      generating: "Generando…",
      exportNote: "Genera un paquete completo para el framework elegido, con íconos, manifest y guía de configuración.",
      liveOutput: "Resultado en vivo",
      previews: "Previsualizaciones",
      remove: "Eliminar",
      removeFile: "Eliminar {filename}",
      replace: "Reemplazar",
      selectedLogo: "Logo seleccionado",
      regular: {
        heading: "Ícono regular del navegador",
        description: "El ícono predeterminado que FavForge usa casi en todas partes, a menos que configures una variante dedicada abajo.",
        controlsLabel: "Controles",
        sourceLabel: "Imagen de origen",
        scale: "Escala",
        padding: "Margen",
        background: "Fondo",
        backgroundColor: "Color de fondo",
        transparent: "Fondo transparente",
      },
      dark: {
        heading: "Ícono de navegador en tema oscuro",
        description: "Opcional. Se muestra en pestañas de navegador oscuras y resultados de búsqueda oscuros en lugar del ícono regular.",
        inherit: "Usar el ícono regular",
        useDifferent: "Usar un ícono distinto",
        chooseFile: "Elegir archivo",
        revert: "Usar el ícono regular en su lugar",
        scale: "Escala",
        padding: "Margen",
        background: "Fondo",
        backgroundColor: "Color de fondo",
        transparent: "Fondo transparente",
      },
      apple: {
        heading: "Ícono de Apple Touch (iOS)",
        description: "Se usa cuando alguien agrega tu sitio a la pantalla de inicio de un iPhone o iPad.",
        inherit: "Usar el ícono regular",
        useDifferent: "Usar un ícono distinto",
        chooseFile: "Elegir archivo",
        revert: "Usar el ícono regular en su lugar",
        scale: "Escala",
        padding: "Margen",
        background: "Fondo",
        backgroundColor: "Color de fondo",
        opaqueNote: "Siempre se renderiza con un fondo opaco: iOS no admite transparencia de forma confiable aquí.",
        appName: "Nombre de la app",
        appNameHelp: "Opcional. Si lo dejas en blanco, iOS usará el título de tu página en la pantalla de inicio.",
        appNameInvalid: "Ingresa un nombre más corto, o deja este campo en blanco.",
      },
      manifest: {
        heading: "Web app manifest (Android)",
        description: "Se usa cuando alguien instala tu sitio desde Android u otra plataforma que lee un web app manifest.",
        inherit: "Usar el ícono regular",
        useDifferent: "Usar un ícono distinto",
        chooseFile: "Elegir archivo",
        revert: "Usar el ícono regular en su lugar",
        scale: "Escala",
        padding: "Margen",
        background: "Fondo",
        backgroundColor: "Color de fondo",
        transparent: "Fondo transparente",
        maskableNote: "La variante maskable siempre se renderiza con un fondo opaco de área segura, sin importar este ajuste.",
        name: "Nombre de la app",
        nameInvalid: "Ingresa un nombre de app.",
        shortName: "Nombre corto",
        shortNameHelp: "Opcional. Déjalo en blanco para reutilizar el nombre de la app.",
        shortNameInvalid: "Ingresa un nombre más corto, o deja este campo en blanco.",
        manifestBackgroundColor: "Color de fondo del manifest",
        backgroundColorHelpLabel: "Acerca del color de fondo",
        backgroundColorHelpText: "El fondo que se muestra detrás de tu app mientras carga la pantalla de inicio tras instalarla. No cambia la imagen de tu ícono, y su apariencia exacta varía según el navegador y la plataforma.",
        themeColor: "Color del tema",
        themeColorHelpLabel: "Acerca del color del tema",
        themeColorHelpText: "Un color que algunos navegadores y plataformas pueden usar para la interfaz circundante, como la barra de direcciones o el marco de la app. Su apariencia exacta varía según el navegador y la plataforma.",
      },
      output: {
        heading: "Ajustes de salida",
        basePath: "Ruta del favicon",
        basePathHelp: "Debe ser relativa a la raíz de tu sitio. Por ejemplo, si tus archivos de favicon estarán en https://ejemplo.com/mi-favicon/favicon.ico, ingresa /mi-favicon/.",
        basePathInvalid: "Ingresa una ruta que empiece con /, sin espacios y sin una URL completa.",
        version: "Versión",
        versionHelp: "Opcional. Si actualizas un favicon existente, define una versión para que los navegadores obtengan los archivos nuevos en lugar de una copia en caché. Solo letras, números, puntos, guiones y guiones bajos.",
        versionInvalid: "Usa solo letras, números, puntos, guiones y guiones bajos.",
        skipMetadataInjection: "Omitir inyección de metadatos",
        skipMetadataInjectionHelp: "De forma predeterminada, las imágenes generadas incluyen una pequeña etiqueta incrustada que indica que fueron creadas por FavForge, la misma convención que usan editores de imágenes como Photoshop y GIMP. Actívalo para omitirla.",
      },
    },
    generation: {
      pendingAnnouncement: "Generando tu paquete de favicons…",
      readyHeading: "Paquete listo",
      downloadAgain: "Descargar de nuevo",
      filesHeading: "Archivos incluidos",
      readmeNote: "Consulta el README.md incluido para la ubicación exacta y la configuración del manifest.",
      errors: {
        FILE_TOO_LARGE: "Tus imágenes de origen superan el límite total de subida de 4 MB.",
        UNSUPPORTED_IMAGE_TYPE: "Usa una imagen de origen PNG, JPEG o SVG.",
        UNPROCESSABLE_IMAGE: "Una de tus imágenes no se pudo procesar de forma segura. Prueba con otra imagen de origen.",
        OUTPUT_TOO_LARGE: "El paquete resultante superó el tamaño de descarga admitido. Prueba con un diseño más simple u otra imagen.",
        INTERNAL_ERROR: "La generación falló en el servidor. Vuelve a intentarlo.",
        INVALID_SETTINGS: "Algunos de tus ajustes no eran válidos. Revisa los campos indicados e inténtalo de nuevo.",
        STORAGE_UNAVAILABLE: "El almacenamiento de favicons no está disponible temporalmente. Inténtalo de nuevo en unos minutos.",
        STORAGE_FAILED: "FavForge no pudo almacenar el paquete generado. Vuelve a intentarlo.",
        RATE_LIMITED: "Se solicitaron demasiados paquetes. Espera un momento e inténtalo de nuevo.",
        storage: "FavForge no pudo guardar este paquete en tu navegador. Vuelve a intentarlo.",
        genericApi: "La solicitud de generación no es válida. Revisa tu imagen de origen y la configuración.",
        network: "FavForge no pudo conectarse al servicio de generación. Revisa tu conexión e inténtalo de nuevo.",
        invalidResponse: "FavForge recibió una respuesta no válida. Vuelve a intentarlo.",
      },
    },
    ready: { metadata: { title: "Tu favicon está listo — FavForge", description: "Descarga tu paquete de favicon con una guía de instalación universal." }, loading: "Cargando tu paquete de favicon…", heading: "Tu favicon está listo", description: "Descarga el paquete y sigue una sola guía que se adapta a tu proyecto.", download: "Descargar paquete de favicon", downloading: "Descargando paquete…", downloadError: "No se pudo descargar el paquete. Inténtalo de nuevo antes de que venzan los enlaces.", startAnother: "Crear otro favicon", recoveryHeading: "Tu paquete ya no está disponible", recoveryDescription: "Este resultado temporal del navegador puede haber vencido. Genera un paquete nuevo para continuar.", manualHeading: "Instalación manual", manualSteps: ["Descarga el paquete de favicon.", "Extrae los assets generados en el directorio de assets servido públicamente por tu sitio (PUBLIC_FOLDER), preservando todas las rutas relativas, especialmente web-app-manifest/ y site.webmanifest.", "Encuentra el único punto compartido de integración de head o metadata del sitio. Inspecciona las declaraciones de favicon existentes y agrega o fusiona las generadas una sola vez; nunca las dupliques por página ni reemplaces metadata a ciegas.", "Despliega y verifica el sitio real. La caché del navegador y el comportamiento de cada plataforma pueden tardar en actualizarse."], markupNote: "Este marcado universal es una referencia. Los proyectos con una API de metadata deben expresar las mismas declaraciones mediante su mecanismo establecido.", copyMarkup: "Copiar marcado de favicon", markupCopied: "Marcado de favicon copiado.", markupCopyError: "No se pudo copiar el marcado de favicon. Selecciónalo y cópialo manualmente.", platformNote: "El comportamiento de favicon varía según el navegador; verifica el sitio desplegado.", expiryNote: "Estos enlaces de descarga vencen una hora después de la generación.", expiresSoon: "Estos enlaces vencen en aproximadamente {minutes} minuto(s).", copyAiPrompt: "Copiar prompt de instalación con IA", aiPromptCopied: "Prompt de instalación con IA copiado.", aiPromptCopyError: "No se pudo copiar el prompt. Selecciónalo y cópialo manualmente." },
    previews: {
      browserTab: "Pestaña del navegador",
      siteTitle: "Mi sitio web increíble",
      searchResult: "Resultado de búsqueda",
      preview: "Vista previa",
      domain: "ejemplo.com",
      searchDescription: "Así podría aparecer el favicon de tu sitio web en un resultado de búsqueda.",
      lightSurface: "Claro",
      darkSurface: "Oscuro",
      mobileIcon: "Ícono móvil",
      shapeLabel: "Forma del ícono",
      rounded: "Redondeado",
      circle: "Círculo",
      square: "Cuadrado",
      appName: "Mi sitio web",
      maskDescription: "Observa cómo responde la imagen a las máscaras de íconos más comunes.",
      mobileArtworkAlt: "Vista previa móvil del logo subido",
      ios: {
        heading: "Pantalla de inicio de iOS",
        homeLabel: "Agregado a la pantalla de inicio",
        artworkAlt: "Vista previa del ícono de Apple Touch",
      },
      android: {
        heading: "Pantalla de inicio de Android",
        homeLabel: "App instalada",
        maskableLabel: "Área segura maskable",
        safeArea: "Algunos lanzadores pueden recortar el contenido fuera del círculo.",
        artworkAlt: "Vista previa del ícono del web app manifest",
      },
    },
    checker: {
      metadata: {
        title: "FavForge — Verificador de favicon",
        description: "Ingresa la URL de tu sitio web y recibe un informe basado en evidencia sobre tus archivos de favicon, la preparación para búsquedas, el ícono de Apple Touch y el web app manifest.",
      },
      eyebrow: "Verificador de favicon",
      title: "¿Tu favicon realmente funciona?",
      description: "Ingresa la URL pública de un sitio web y FavForge revisará su página, sus archivos de favicon y su manifest para informarte exactamente qué está declarado, es alcanzable y tiene el tamaño correcto.",
      form: {
        urlLabel: "URL del sitio web",
        urlPlaceholder: "https://ejemplo.com",
        urlHelp: "Ingresa una dirección de sitio web pública. Solo revisamos lo que tu página y tu manifest ya declaran.",
        urlInvalid: "Ingresa una dirección de sitio web que comience con https:// o http://.",
        submit: "Revisar favicon",
        submitting: "Revisando…",
      },
      whatWeCheck: {
        heading: "Qué revisamos",
        items: [
          {
            title: "Archivos y formatos de favicon",
            description: "Si hay un favicon SVG, un PNG de 96×96 y un .ico clásico con fotogramas de 16, 32 y 48 píxeles declarados, alcanzables y con el tamaño correcto.",
          },
          {
            title: "Preparación para resultados de búsqueda",
            description: "Si tu página enlaza un ícono cuadrado que los motores de búsqueda podrían usar; esto no garantiza que Google lo muestre.",
          },
          {
            title: "Ícono para la pantalla de inicio de iOS",
            description: "Si hay un apple-touch-icon declarado de 180×180, para que tu sitio se vea bien al agregarlo a la pantalla de inicio de un iPhone o iPad.",
          },
          {
            title: "Android y web app manifest",
            description: "Si tu manifest es válido y declara íconos de 192×192, 512×512 y maskable, para que los accesos directos instalados se vean correctamente.",
          },
        ],
      },
      pendingAnnouncement: "Revisando la configuración del favicon del sitio…",
      errors: {
        INVALID_URL: "Ingresa una dirección de sitio web válida que comience con https:// o http://.",
        BLOCKED_DESTINATION: "Esa dirección no se puede revisar. Ingresa la URL de un sitio web público.",
        UNREACHABLE_TARGET: "No se pudo acceder al sitio web. Verifica la dirección e inténtalo de nuevo.",
        FETCH_TIMEOUT: "La revisión tardó demasiado y se agotó el tiempo. Inténtalo de nuevo en un momento.",
        RESPONSE_TOO_LARGE: "Una de las respuestas del sitio era demasiado grande para revisarla.",
        RATE_LIMITED: "Se solicitaron demasiadas revisiones. Espera un momento e inténtalo de nuevo.",
        INTERNAL_ERROR: "La revisión falló de nuestro lado. Vuelve a intentarlo.",
        network: "No se pudo contactar a FavForge. Revisa tu conexión e inténtalo de nuevo.",
        invalidResponse: "Se recibió una respuesta inesperada. Vuelve a intentarlo.",
      },
      result: {
        summaryHeading: {
          perfect: "¡Tu favicon es perfecto!",
          "needs-attention": "Tu favicon necesita atención",
          incomplete: "Tu configuración de favicon está incompleta",
        },
        summaryDescription: {
          perfect: "Todas las revisiones obligatorias pasaron sin advertencias. Recuerda: el comportamiento del navegador, la búsqueda y el sistema operativo puede variar igualmente.",
          "needs-attention": "Las revisiones obligatorias pasaron, pero faltan o deben corregirse algunos íconos recomendados.",
          incomplete: "Falta o no se puede acceder a uno o más archivos de favicon obligatorios.",
        },
        checkAnother: "Revisar otro sitio",
        showDetails: "Mostrar detalles",
        showLess: "Mostrar menos",
        categories: {
          classic: "Favicon clásico y SVG",
          search: "Preparación para búsquedas",
          apple: "Ícono de Apple Touch",
          manifest: "Web app manifest",
        },
        severity: { pass: "Correcto", warning: "Advertencia", fail: "Error", info: "Info" },
        findings: {
          svgNotDeclared: "No se declaró ningún favicon SVG.",
          svgUnreachable: "No se pudo acceder al favicon SVG declarado.",
          svgMalformed: "El favicon SVG declarado no se pudo leer de forma segura.",
          svgNotSquare: "El favicon SVG no es cuadrado.",
          svgOk: "El favicon SVG está declarado y es cuadrado.",
          png96Unreachable: "No se pudo acceder al favicon PNG de 96×96 declarado.",
          png96Malformed: "El favicon PNG de 96×96 declarado no se pudo decodificar.",
          png96WrongSize: "El favicon PNG de 96×96 no mide exactamente 96×96.",
          png96Ok: "El favicon PNG de 96×96 es alcanzable y tiene el tamaño correcto.",
          icoMissing: "No se encontró favicon.ico en la raíz del sitio.",
          icoUnreachable: "No se pudo acceder al archivo favicon.ico.",
          icoMalformed: "El archivo favicon.ico no se pudo analizar.",
          icoMissingFrames: "Al favicon.ico le faltan fotogramas de tamaño: {sizes}.",
          icoOk: "favicon.ico incluye fotogramas de 16×16, 32×32 y 48×48.",
          searchReady: "Hay un ícono cuadrado utilizable para resultados de búsqueda.",
          searchNotReady: "No se encontró un candidato probable de favicon para búsquedas.",
          appleMissing: "No se declaró ningún apple-touch-icon.",
          appleUnreachable: "No se pudo acceder al apple-touch-icon declarado.",
          appleMalformed: "El apple-touch-icon declarado no se pudo decodificar.",
          appleNotSquare: "El apple-touch-icon no es cuadrado.",
          appleWrongSize: "El apple-touch-icon no mide exactamente 180×180.",
          appleOk: "El apple-touch-icon está declarado, es cuadrado y mide 180×180.",
          appleTitle: "El título de la página \"{title}\" probablemente se use como etiqueta en la pantalla de inicio de iOS.",
          manifestMissing: "No se declaró ningún web app manifest.",
          manifestUnreachable: "No se pudo acceder al manifest declarado.",
          manifestInvalid: "El manifest no se pudo analizar como JSON válido.",
          manifestOk: "El web app manifest es alcanzable y válido.",
          manifestFieldsMissing: "Al manifest le falta: {fields}.",
          manifestFieldsOk: "El manifest tiene nombre, nombre corto, color de fondo y color de tema.",
          manifest192Missing: "El manifest no tiene un ícono de 192×192.",
          manifest192Unreachable: "No se pudo acceder al ícono de 192×192 del manifest.",
          manifest192WrongSize: "El ícono de 192×192 del manifest no tiene el tamaño correcto.",
          manifest192Ok: "El manifest tiene un ícono de 192×192 funcional.",
          manifest512Missing: "El manifest no tiene un ícono de 512×512.",
          manifest512Unreachable: "No se pudo acceder al ícono de 512×512 del manifest.",
          manifest512WrongSize: "El ícono de 512×512 del manifest no tiene el tamaño correcto.",
          manifest512Ok: "El manifest tiene un ícono de 512×512 funcional.",
          manifestMaskableMissing: "No se encontró ningún ícono maskable — opcional, pero recomendado para Android.",
          manifestMaskableInvalid: "No se pudo acceder al ícono maskable o no es cuadrado.",
          manifestMaskableOk: "El manifest tiene un ícono maskable funcional.",
        },
        previews: {
          heading: "Vistas previas",
          browser: "Pestaña del navegador",
          search: "Resultado de búsqueda",
          ios: "Pantalla de inicio de iOS",
          android: "Pantalla de inicio de Android",
          noPreview: "Vista previa no disponible",
          disclaimer: "Estas son vistas previas aproximadas, no réplicas exactas del navegador, la búsqueda o el sistema operativo.",
        },
      },
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
