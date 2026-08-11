import type { Locale } from "@/lib/i18n/config";
import type { Technology } from "@/lib/setup-guides";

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
      storage: string;
      genericApi: string;
      network: string;
      invalidResponse: string;
    };
  };
  ready: { metadata: { title: string; description: string }; heading: string; description: string; download: string; startAnother: string; recoveryHeading: string; recoveryDescription: string; tabs: Record<Technology, string>; steps: Record<Technology, { placement: string; note: string }>; copy: string; copied: string; copyError: string; platformNote: string };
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
};

const dictionaries: Record<Locale, Dictionary> = {
  en: {
    navigation: {
      home: "FavForge home",
      primary: "Primary navigation",
      features: "Features",
      package: "Package",
      openGenerator: "Open generator",
      language: "Language",
      english: "English",
      spanish: "Spanish",
      skipToContent: "Skip to content",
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
        FILE_TOO_LARGE: "One of your source images exceeds the 4 MB limit.",
        UNSUPPORTED_IMAGE_TYPE: "Use a PNG, JPEG, or SVG source image.",
        UNPROCESSABLE_IMAGE: "One of your images could not be processed safely. Try another source.",
        OUTPUT_TOO_LARGE: "The resulting package exceeded the supported download size. Try simpler artwork or another source.",
        INTERNAL_ERROR: "Generation failed on the server. Please retry.",
        INVALID_SETTINGS: "Some of your settings were invalid. Review the highlighted fields and try again.",
        storage: "FavForge could not save this package in your browser. Please retry.",
        genericApi: "The generation request was invalid. Review your source and settings.",
        network: "FavForge could not reach the generation service. Check your connection and retry.",
        invalidResponse: "FavForge received an invalid response. Please retry.",
      },
    },
    ready: { metadata: { title: "Your favicon is ready — FavForge", description: "Download your favicon package and follow setup steps for your technology." }, heading: "Your favicon is ready", description: "Download the package, then choose your technology for exact setup steps.", download: "Download favicon package", startAnother: "Start another favicon", recoveryHeading: "Your package is no longer available", recoveryDescription: "This temporary browser-local result may have expired. Generate a new package to continue.", tabs: { html: "HTML", react: "React", nextjs: "Next.js", rails: "Ruby on Rails", node: "Node", "node-cli": "Node CLI", gulp: "Gulp", grunt: "Grunt", aspnet: "ASP.NET Core" }, steps: { html: { placement: "Extract the package into your static site's web root.", note: "Add this markup to the document head." }, react: { placement: "Copy assets into your toolchain's public or static directory.", note: "React does not prescribe a document/head file; use your toolchain's convention." }, nextjs: { placement: "Copy the universal package assets into public/.", note: "Use explicit metadata rather than App Router file conventions." }, rails: { placement: "Copy assets into public/.", note: "Add markup to app/views/layouts/application.html.erb." }, node: { placement: "Copy assets into the public directory served by your Node server.", note: "This assumes your server renders an HTML document." }, "node-cli": { placement: "A terminal-only Node CLI has no browser favicon surface.", note: "Use the guide for its web documentation or companion web app instead." }, gulp: { placement: "Copy assets from your static source into the built site root.", note: "Gulp is a build tool; add markup in the generated site's document template." }, grunt: { placement: "Copy assets from your static source into the built site root.", note: "Grunt is a build tool; add markup in the generated site's document template." }, aspnet: { placement: "Copy assets into wwwroot/.", note: "Add markup to Views/Shared/_Layout.cshtml or your shared Razor layout." } }, copy: "Copy code", copied: "Code copied.", copyError: "Couldn’t copy code. Select and copy it manually.", platformNote: "Favicon behavior varies by browser; verify the deployed site." },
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
  },
  es: {
    navigation: {
      home: "Inicio de FavForge",
      primary: "Navegación principal",
      features: "Funciones",
      package: "Paquete",
      openGenerator: "Abrir el generador",
      language: "Idioma",
      english: "Inglés",
      spanish: "Español",
      skipToContent: "Saltar al contenido",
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
        FILE_TOO_LARGE: "Una de tus imágenes de origen supera el límite de 4 MB.",
        UNSUPPORTED_IMAGE_TYPE: "Usa una imagen de origen PNG, JPEG o SVG.",
        UNPROCESSABLE_IMAGE: "Una de tus imágenes no se pudo procesar de forma segura. Prueba con otra imagen de origen.",
        OUTPUT_TOO_LARGE: "El paquete resultante superó el tamaño de descarga admitido. Prueba con un diseño más simple u otra imagen.",
        INTERNAL_ERROR: "La generación falló en el servidor. Vuelve a intentarlo.",
        INVALID_SETTINGS: "Algunos de tus ajustes no eran válidos. Revisa los campos indicados e inténtalo de nuevo.",
        storage: "FavForge no pudo guardar este paquete en tu navegador. Vuelve a intentarlo.",
        genericApi: "La solicitud de generación no es válida. Revisa tu imagen de origen y la configuración.",
        network: "FavForge no pudo conectarse al servicio de generación. Revisa tu conexión e inténtalo de nuevo.",
        invalidResponse: "FavForge recibió una respuesta no válida. Vuelve a intentarlo.",
      },
    },
    ready: { metadata: { title: "Tu favicon está listo — FavForge", description: "Descarga tu paquete de favicon y sigue los pasos para tu tecnología." }, heading: "Tu favicon está listo", description: "Descarga el paquete y luego elige tu tecnología para ver los pasos exactos.", download: "Descargar paquete de favicon", startAnother: "Crear otro favicon", recoveryHeading: "Tu paquete ya no está disponible", recoveryDescription: "Este resultado temporal del navegador puede haber vencido. Genera un paquete nuevo para continuar.", tabs: { html: "HTML", react: "React", nextjs: "Next.js", rails: "Ruby on Rails", node: "Node", "node-cli": "Node CLI", gulp: "Gulp", grunt: "Grunt", aspnet: "ASP.NET Core" }, steps: { html: { placement: "Extrae el paquete en la raíz web de tu sitio estático.", note: "Agrega este marcado al head del documento." }, react: { placement: "Copia los assets al directorio public o static de tu herramienta.", note: "React no define un archivo de documento/head; usa la convención de tu herramienta." }, nextjs: { placement: "Copia los assets universales a public/.", note: "Usa metadata explícita en lugar de convenciones de archivos de App Router." }, rails: { placement: "Copia los assets a public/.", note: "Agrega el marcado a app/views/layouts/application.html.erb." }, node: { placement: "Copia los assets al directorio público que sirve tu servidor Node.", note: "Esto supone que tu servidor renderiza un documento HTML." }, "node-cli": { placement: "Un Node CLI solo de terminal no tiene una superficie de favicon en el navegador.", note: "Usa la guía para su documentación web o aplicación web complementaria." }, gulp: { placement: "Copia los assets desde la fuente estática hasta la raíz del sitio compilado.", note: "Gulp es una herramienta de compilación; agrega el marcado en la plantilla del sitio generado." }, grunt: { placement: "Copia los assets desde la fuente estática hasta la raíz del sitio compilado.", note: "Grunt es una herramienta de compilación; agrega el marcado en la plantilla del sitio generado." }, aspnet: { placement: "Copia los assets a wwwroot/.", note: "Agrega el marcado a Views/Shared/_Layout.cshtml o tu layout Razor compartido." } }, copy: "Copiar código", copied: "Código copiado.", copyError: "No se pudo copiar el código. Selecciónalo y cópialo manualmente.", platformNote: "El comportamiento de favicon varía según el navegador; verifica el sitio desplegado." },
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
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
