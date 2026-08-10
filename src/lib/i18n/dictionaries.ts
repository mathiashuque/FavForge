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
    exportNote: string;
    liveOutput: string;
    previews: string;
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
      formats: "PNG, JPEG or SVG",
      invalidType: "Choose a PNG, JPEG, or SVG file.",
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
      exportNote: "Next.js export support coming next.",
      liveOutput: "Live output",
      previews: "Previews",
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
      formats: "PNG, JPEG o SVG",
      invalidType: "Elige un archivo PNG, JPEG o SVG.",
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
      exportNote: "La exportación para Next.js llegará próximamente.",
      liveOutput: "Resultado en vivo",
      previews: "Previsualizaciones",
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
