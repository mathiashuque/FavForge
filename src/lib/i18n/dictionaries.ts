import type { Locale } from "@/lib/i18n/config";

type CapabilityItem = { title: string; description: string };

export type Dictionary = {
  navigation: {
    home: string;
    primary: string;
    features: string;
    apiFirst: string;
    openGenerator: string;
    language: string;
    english: string;
    spanish: string;
    skipToContent: string;
  };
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
    api: {
      heading: string;
      description: string;
      requestLabel: string;
      responseLabel: string;
      cta: string;
    };
    finalCta: {
      heading: string;
      description: string;
      cta: string;
    };
    footer: { description: string };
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
    controls: string;
    sourceArtwork: string;
    remove: string;
    removeFile: string;
    selectedLogo: string;
    replace: string;
    scale: string;
    padding: string;
    background: string;
    backgroundColor: string;
    transparent: string;
    generate: string;
    generating: string;
    exportNote: string;
    liveOutput: string;
    previews: string;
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
      genericApi: string;
      network: string;
      invalidResponse: string;
    };
  };
  previews: {
    browserTab: string;
    siteTitle: string;
    searchResult: string;
    preview: string;
    domain: string;
    searchDescription: string;
    mobileIcon: string;
    shapeLabel: string;
    rounded: string;
    circle: string;
    square: string;
    appName: string;
    maskDescription: string;
    mobileArtworkAlt: string;
  };
};

const dictionaries: Record<Locale, Dictionary> = {
  en: {
    navigation: {
      home: "FavForge home",
      primary: "Primary navigation",
      features: "Features",
      apiFirst: "API",
      openGenerator: "Open generator",
      language: "Language",
      english: "English",
      spanish: "Spanish",
      skipToContent: "Skip to content",
    },
    landing: {
      metadata: {
        title: "FavForge — Favicon generator for developers",
        description: "Turn one PNG, JPEG, or SVG into a previewed, validated favicon package for your web app, through a public generation API.",
      },
      hero: {
        eyebrow: "Favicon workspace",
        title: "One image in. A validated favicon package out.",
        description: "FavForge previews your logo across browser tabs, search results, and mobile home screens, then generates a complete, framework-ready package through the same API you could call yourself.",
        primaryCta: "Open the generator",
        secondaryCta: "See the API",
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
            description: "The same public API the frontend calls renders your source image server-side and returns a validated, ready-to-ship ZIP.",
          },
        ],
      },
      api: {
        heading: "API-first, not API-only",
        description: "Every package FavForge generates comes from a single versioned, stateless endpoint, the same one available to your own scripts and CI pipelines.",
        requestLabel: "Request",
        responseLabel: "Returns",
        cta: "Try it in the generator",
      },
      finalCta: {
        heading: "Ready to forge your favicon?",
        description: "Upload one image and leave with a complete, framework-ready package in a couple of minutes.",
        cta: "Go to the generator",
      },
      footer: {
        description: "FavForge is a developer-focused portfolio project for previewing and generating favicon packages.",
      },
    },
    generator: {
      metadata: {
        title: "FavForge Generator — Build your favicon package",
        description: "Upload a PNG, JPEG, or SVG, customize scale and background, then generate and download a validated Next.js favicon package.",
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
      controls: "Controls",
      sourceArtwork: "Source artwork",
      remove: "Remove",
      removeFile: "Remove {filename}",
      selectedLogo: "Selected logo",
      replace: "Replace",
      scale: "Scale",
      padding: "Padding",
      background: "Background",
      backgroundColor: "Background color",
      transparent: "Transparent background",
      generate: "Generate favicon package",
      generating: "Generating…",
      exportNote: "Generates a complete Next.js package: favicon.ico, app icons, a web manifest, and a setup README.",
      liveOutput: "Live output",
      previews: "Previews",
    },
    generation: {
      pendingAnnouncement: "Generating your favicon package…",
      readyHeading: "Package ready",
      downloadAgain: "Download again",
      filesHeading: "Included files",
      readmeNote: "See the included README.md for exact placement and manifest setup.",
      errors: {
        FILE_TOO_LARGE: "Your source image exceeds the 4 MB limit.",
        UNSUPPORTED_IMAGE_TYPE: "Use a PNG, JPEG, or SVG source image.",
        UNPROCESSABLE_IMAGE: "This image could not be processed safely. Try another source.",
        OUTPUT_TOO_LARGE: "The resulting package exceeded the supported download size. Try simpler artwork or another source.",
        INTERNAL_ERROR: "Generation failed on the server. Please retry.",
        genericApi: "The generation request was invalid. Review your source and settings.",
        network: "FavForge could not reach the generation service. Check your connection and retry.",
        invalidResponse: "FavForge received an invalid response. Please retry.",
      },
    },
    previews: {
      browserTab: "Browser tab",
      siteTitle: "My awesome website",
      searchResult: "Search result",
      preview: "Preview",
      domain: "example.com",
      searchDescription: "This is how your website favicon could appear in a search result.",
      mobileIcon: "Mobile icon",
      shapeLabel: "Icon shape",
      rounded: "Rounded",
      circle: "Circle",
      square: "Square",
      appName: "My website",
      maskDescription: "See how the artwork responds to common icon masks.",
      mobileArtworkAlt: "Uploaded logo mobile icon preview",
    },
  },
  es: {
    navigation: {
      home: "Inicio de FavForge",
      primary: "Navegación principal",
      features: "Funciones",
      apiFirst: "API",
      openGenerator: "Abrir el generador",
      language: "Idioma",
      english: "Inglés",
      spanish: "Español",
      skipToContent: "Saltar al contenido",
    },
    landing: {
      metadata: {
        title: "FavForge — Generador de favicons para desarrolladores",
        description: "Convierte una imagen PNG, JPEG o SVG en un paquete de favicons previsualizado y validado para tu aplicación web, mediante una API pública de generación.",
      },
      hero: {
        eyebrow: "Espacio de trabajo",
        title: "Una imagen. Un paquete de favicons validado.",
        description: "FavForge previsualiza tu logo en pestañas del navegador, resultados de búsqueda y pantallas de inicio móviles, y luego genera un paquete completo y listo para tu framework mediante la misma API que tú mismo podrías usar.",
        primaryCta: "Probar el generador",
        secondaryCta: "Ver la API",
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
            description: "La misma API pública que usa el frontend procesa tu imagen de origen en el servidor y devuelve un ZIP validado y listo para publicar.",
          },
        ],
      },
      api: {
        heading: "API-first, no solo API",
        description: "Cada paquete que genera FavForge proviene de un único endpoint versionado y sin estado, el mismo disponible para tus propios scripts y pipelines de CI.",
        requestLabel: "Solicitud",
        responseLabel: "Devuelve",
        cta: "Pruébalo en el generador",
      },
      finalCta: {
        heading: "¿Listo para forjar tu favicon?",
        description: "Sube una imagen y obtén un paquete completo y listo para tu framework en un par de minutos.",
        cta: "Ir al generador",
      },
      footer: {
        description: "FavForge es un proyecto de portafolio para desarrolladores enfocado en previsualizar y generar paquetes de favicons.",
      },
    },
    generator: {
      metadata: {
        title: "Generador de FavForge — Crea tu paquete de favicons",
        description: "Sube un PNG, JPEG o SVG, ajusta la escala y el fondo, y luego genera y descarga un paquete de favicons validado para Next.js.",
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
      controls: "Controles",
      sourceArtwork: "Imagen de origen",
      remove: "Eliminar",
      removeFile: "Eliminar {filename}",
      selectedLogo: "Logo seleccionado",
      replace: "Reemplazar",
      scale: "Escala",
      padding: "Margen",
      background: "Fondo",
      backgroundColor: "Color de fondo",
      transparent: "Fondo transparente",
      generate: "Generar paquete de favicons",
      generating: "Generando…",
      exportNote: "Genera un paquete completo para Next.js: favicon.ico, íconos de la app, un manifest y un README de configuración.",
      liveOutput: "Resultado en vivo",
      previews: "Previsualizaciones",
    },
    generation: {
      pendingAnnouncement: "Generando tu paquete de favicons…",
      readyHeading: "Paquete listo",
      downloadAgain: "Descargar de nuevo",
      filesHeading: "Archivos incluidos",
      readmeNote: "Consulta el README.md incluido para la ubicación exacta y la configuración del manifest.",
      errors: {
        FILE_TOO_LARGE: "Tu imagen de origen supera el límite de 4 MB.",
        UNSUPPORTED_IMAGE_TYPE: "Usa una imagen de origen PNG, JPEG o SVG.",
        UNPROCESSABLE_IMAGE: "Esta imagen no se pudo procesar de forma segura. Prueba con otra imagen de origen.",
        OUTPUT_TOO_LARGE: "El paquete resultante superó el tamaño de descarga admitido. Prueba con un diseño más simple u otra imagen.",
        INTERNAL_ERROR: "La generación falló en el servidor. Vuelve a intentarlo.",
        genericApi: "La solicitud de generación no es válida. Revisa tu imagen de origen y la configuración.",
        network: "FavForge no pudo conectarse al servicio de generación. Revisa tu conexión e inténtalo de nuevo.",
        invalidResponse: "FavForge recibió una respuesta no válida. Vuelve a intentarlo.",
      },
    },
    previews: {
      browserTab: "Pestaña del navegador",
      siteTitle: "Mi sitio web increíble",
      searchResult: "Resultado de búsqueda",
      preview: "Vista previa",
      domain: "ejemplo.com",
      searchDescription: "Así podría aparecer el favicon de tu sitio web en un resultado de búsqueda.",
      mobileIcon: "Ícono móvil",
      shapeLabel: "Forma del ícono",
      rounded: "Redondeado",
      circle: "Círculo",
      square: "Cuadrado",
      appName: "Mi sitio web",
      maskDescription: "Observa cómo responde la imagen a las máscaras de íconos más comunes.",
      mobileArtworkAlt: "Vista previa móvil del logo subido",
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
