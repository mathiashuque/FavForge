import type { Locale } from "@/lib/i18n/config";

export type Dictionary = {
  metadata: { title: string; description: string };
  navigation: {
    home: string;
    primary: string;
    checker: string;
    github: string;
    language: string;
    english: string;
    spanish: string;
  };
  hero: { eyebrow: string; title: string; description: string };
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
    metadata: {
      title: "FavForge — Favicon generator for developers",
      description: "Preview and prepare polished favicon packages for modern web applications.",
    },
    navigation: {
      home: "FavForge home",
      primary: "Primary navigation",
      checker: "Checker",
      github: "GitHub",
      language: "Language",
      english: "English",
      spanish: "Spanish",
    },
    hero: {
      eyebrow: "Favicon workspace",
      title: "Forge the perfect favicon.",
      description: "Upload one image, preview it everywhere, and export a favicon package ready for your web app.",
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
      exportNote: "Next.js export support coming next.",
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
    metadata: {
      title: "FavForge — Generador de favicons para desarrolladores",
      description: "Previsualiza y prepara paquetes de favicons para aplicaciones web modernas.",
    },
    navigation: {
      home: "Inicio de FavForge",
      primary: "Navegación principal",
      checker: "Verificador",
      github: "GitHub",
      language: "Idioma",
      english: "Inglés",
      spanish: "Español",
    },
    hero: {
      eyebrow: "Espacio de trabajo",
      title: "Forja el favicon perfecto.",
      description: "Sube una imagen, previsualízala en todas partes y exporta un paquete de favicons listo para tu aplicación web.",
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
      exportNote: "La exportación para Next.js llegará próximamente.",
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
