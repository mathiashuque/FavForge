# Auditoría de mejoras de FavForge

Fecha: 2026-08-12

Alcance: producto, experiencia de usuario, arquitectura, seguridad, operación, documentación y calidad.

Estado analizado: árbol de trabajo actual, incluidas las modificaciones locales existentes al iniciar la auditoría.

## Resumen ejecutivo

FavForge ya tiene una base poco común para un proyecto de este tamaño: dominio bien separado de React, validación en tiempo de ejecución, procesamiento de imágenes acotado, i18n coherente, rutas canónicas, almacenamiento privado con URLs firmadas y una cobertura automatizada amplia. No conviene reescribirlo ni agregar infraestructura pesada.

La prioridad inmediata tampoco debería ser sumar formatos o frameworks. Antes de exponerlo a tráfico real hay cuatro asuntos que afectan la confiabilidad de la promesa actual:

1. Las dos rutas costosas siguen sin protección externa contra abuso.
2. El checker declara un presupuesto total de tiempo que no se aplica de forma absoluta a una respuesta en curso, y consume cuerpos de redirección sin límite de bytes.
3. El límite de 4 MB se aplica a cada archivo, no al multipart completo; con iconos dedicados el navegador puede construir una petición muy superior al límite de la plataforma documentado por el propio proyecto.
4. Los contratos de documentación y E2E no están sincronizados con el flujo vigente de paquete universal, URLs firmadas y workspace de resultado.

Después de estabilizar esos puntos, el mayor salto de calidad vendría de cerrar dos fronteras de confianza: no cargar directamente en el navegador las imágenes remotas descubiertas por el checker y sustituir el filtro de SVG por expresiones regulares por una política estructural verificable. En paralelo, la validación del editor debería impedir el envío de datos que ya sabe que son inválidos.

## Qué está bien resuelto

- La separación entre rutas, dominio de imagen, perfiles, ZIP, checker y almacenamiento permite mejorar piezas de forma aislada.
- La generación repite en servidor las validaciones relevantes, verifica firma y MIME, acota dimensiones y píxeles decodificados y usa `sharp` con límites explícitos.
- El checker evita el patrón inseguro de resolver DNS y luego delegar una segunda resolución a `fetch`; la conexión usa un `lookup` validado y vuelve a comprobar redirecciones.
- El resultado generado usa un Blob privado, URLs GET firmadas de una hora, rollback de cargas parciales y limpieza autenticada.
- La política de locales es consistente: inglés canónico sin prefijo, español bajo `/es` y cambio de idioma consciente de la superficie.
- Los componentes contemplan teclado, foco visible, mensajes accesibles, limpieza de object URLs y reducción de movimiento.
- La base de pruebas es sustancial: 28 archivos y 259 pruebas unitarias pasan en el estado actual.
- El build de producción y TypeScript pasan, y `npm audit --omit=dev --audit-level=high` no detecta vulnerabilidades.

## Prioridades

| ID | Prioridad | Mejora | Impacto principal | Esfuerzo orientativo |
| --- | --- | --- | --- | --- |
| F-01 | P0 | Aplicar un deadline real y límites completos al fetcher | Seguridad y disponibilidad | M |
| F-02 | P0 | Configurar rate limiting externo para generate y checker | Coste y abuso | S-M |
| F-03 | P0 | Hacer coherente el límite total del multipart con Vercel | Flujo de generación | S |
| F-04 | P0 | Restaurar los gates de lint y E2E | Confianza para desplegar | M |
| F-05 | P1 | Servir previews inmutables y saneadas desde mismo origen | Privacidad y seguridad | M |
| F-06 | P1 | Endurecer la política de SVG que luego se exporta | Seguridad del artefacto | M-L |
| F-07 | P1 | Unificar y bloquear la validación del editor | UX y corrección | S-M |
| F-08 | P1 | Consolidar contrato, documentación y perfiles de exportación | Mantenibilidad | M |
| F-09 | P1 | Mejorar la precisión del descubrimiento del checker | Valor del producto | M |
| F-10 | P2 | Tratar la expiración del resultado como estado de UI | UX | S |
| F-11 | P2 | Añadir observabilidad y presupuestos medidos | Operación | M |
| F-12 | P2 | Completar configuración local y hardening web | DX y defensa en profundidad | S-M |

## Hallazgos detallados

### F-01 — El presupuesto total del checker no es un deadline real

**Evidencia.** [`fetcher.ts`](../src/lib/checker/fetcher.ts) calcula el tiempo restante antes de abrir cada petición, pero lo pasa a la opción `timeout` de `http.request`. Ese timeout detecta inactividad del socket; no cancela una respuesta que entregue bytes lentamente durante más de los 20 segundos totales. En una redirección, `res.resume()` consume el cuerpo completo sin aplicar `MAX_RESPONSE_BYTES`. Además, `ASSET_FETCH_CONCURRENCY` está declarado en [`limits.ts`](../src/lib/checker/limits.ts) pero no se usa, y no existe una prueba directa de `fetcher.ts`.

**Impacto.** Un destino hostil puede retener una función mucho más tiempo que el presupuesto anunciado o enviar un cuerpo grande en cada redirección. Esto aumenta el riesgo de agotamiento de concurrencia y coste, incluso con la clasificación SSRF correcta.

**Recomendación.** Instalar un temporizador absoluto por petición basado en `deadlineAt`, destruir request y response al vencer, contabilizar bytes también durante redirecciones y probar servidores lentos, cuerpos de redirección grandes, sockets que gotean bytes y cadenas de redirects. Si se usa concurrencia para assets, que sea realmente acotada por `ASSET_FETCH_CONCURRENCY` y por el mismo deadline compartido.

**Criterio de aceptación.** Ninguna ejecución supera el presupuesto total más una tolerancia pequeña de cierre; todo cuerpo, incluidas redirecciones, tiene límite; las pruebas usan un servidor HTTP local controlado y cubren cancelación y cleanup de sockets.

### F-02 — Falta protección contra abuso en las rutas costosas

**Evidencia.** [`idea.md`](../idea.md) reconoce que ni `/api/v1/generate` ni `/api/v1/check` implementan rate limiting. Ambas rutas son alcanzables directamente: una consume CPU y almacenamiento, la otra realiza fetches salientes.

**Impacto.** Riesgo directo de coste, saturación de funciones, consumo de Blob y uso del checker como relay de escaneo hacia destinos públicos.

**Recomendación.** Configurar un límite externo/edge antes de tráfico real, con políticas separadas por ruta. Combinar ventana corta y cuota sostenida, responder `429` usando el contrato JSON existente y medir rechazos. Restringir el checker a puertos web esperados salvo que exista un caso de uso demostrado. Evitar un contador solo en memoria, porque no sería consistente entre instancias.

**Criterio de aceptación.** Prueba en preview o staging que exceda ambas políticas, confirme `429`, no invoque el procesamiento interno y genere una métrica sin registrar URLs ni imágenes.

### F-03 — El límite de subida no coincide con el límite total de la petición

**Evidencia.** [`file-validation.ts`](../src/lib/image/file-validation.ts) y la ruta validan 4 MB por archivo. [`route.ts`](../src/app/api/v1/generate/route.ts) permite hasta cuatro imágenes y hace un rechazo temprano cercano a 18 MB. Sin embargo, la arquitectura documenta un límite ordinario de request de Vercel de 4,5 MB. El rechazo temprano depende además de que `Content-Length` esté presente y sea numérico; después, `request.formData()` materializa el body completo.

**Impacto.** Una selección válida para el cliente —por ejemplo, regular más variantes dedicadas— puede ser rechazada por la plataforma antes de que FavForge pueda devolver su error localizado. Es una falla especialmente confusa porque cada archivo pasa la validación visible.

**Recomendación.** Para la solución pequeña, definir un único presupuesto total de multipart, reservar overhead y validarlo en el navegador sumando todos los archivos antes de enviar. Repetir la comprobación con `Content-Length` cuando exista y documentar que el límite es total. Si el producto necesita cuatro fuentes grandes, mover únicamente las fuentes a una subida temporal firmada; no aumentar una constante que la plataforma no acepta.

**Criterio de aceptación.** Una petición con varias fuentes justo bajo el presupuesto funciona y una que lo excede se detiene en el navegador con mensaje localizado; la ruta conserva defensa en profundidad y hay una prueba multiarchivo de límite agregado.

### F-04 — Los gates de calidad no representan el flujo actual

**Evidencia.** En esta auditoría:

- `npm test`: 28 archivos y 259 pruebas pasan.
- `npm run typecheck`: pasa.
- `npm run build`: pasa, con el warning esperado de `metadataBase` al no definir `SITE_URL` localmente.
- `npm run lint`: falla con miles de hallazgos porque ESLint recorre `.claude/worktrees/**`; al excluir ese directorio, el código del proyecto pasa.
- `npm run test:e2e`: 185 de 294 casos pasan y 109 fallan. WebKit no puede arrancar por dependencias del host, pero también hay fallos reales o expectativas obsoletas en Chromium/Firefox.

Ejemplos concretos de desalineación: [`generate-and-download.spec.ts`](../e2e/generate-and-download.spec.ts) espera descarga automática, `favforge-nextjs.zip` y rutas `app/`/`public/`; [`EditorShell.tsx`](../src/components/editor/EditorShell.tsx) guarda el resultado y navega al workspace, mientras la ruta genera el paquete universal. Otros timeouts locales se amplifican porque la configuración usa muchos workers fuera de CI.

**Recomendación.** Ignorar `.claude/worktrees/**` en ESLint; actualizar los E2E al contrato JSON + IndexedDB + ready workspace; mantener la generación real cubierta en la integración de la ruta con el límite de almacenamiento mockeado; y reservar E2E para la experiencia de navegador. Añadir un smoke del flujo nuevo por locale y por motor. Documentar o automatizar `playwright install --with-deps` para la ejecución local completa.

**Criterio de aceptación.** Los cuatro comandos canónicos de calidad pasan desde este workspace y desde un checkout limpio; ningún test menciona nombres o rutas del perfil Next.js retirado si el producto sigue siendo universal.

### F-05 — El navegador vuelve a solicitar assets remotos ya auditados

**Evidencia.** [`check.ts`](../src/lib/checker/check.ts) devuelve URLs absolutas como previews y [`CheckerResult.tsx`](../src/components/checker/CheckerResult.tsx) las usa directamente en `<img src>`. Por tanto, el contenido mostrado no son los mismos bytes inspeccionados por el servidor: el navegador resuelve y descarga otra vez el recurso. El guard de [`check-client.ts`](../src/lib/api/check-client.ts) solo exige que la URL sea un string y también acepta cualquier string para categoría, severidad y status del resumen.

**Impacto.** El tercero recibe IP y metadatos de red del usuario, el contenido puede cambiar después de la auditoría y la segunda resolución ocurre fuera de las garantías SSRF del servidor. También dificulta una CSP restrictiva.

**Recomendación.** Durante la inspección, rasterizar como máximo cuatro thumbnails pequeños, sin metadata, y devolver datos inmutables con un tamaño total estricto —por ejemplo, data URLs PNG/WebP saneadas— o referencias same-origin de vida corta. Nunca devolver SVG remoto crudo para renderizado. Compartir un esquema estricto del DTO y limitar previews a la forma/scheme elegida. Definir `referrerPolicy="no-referrer"` como defensa temporal si el cambio estructural no puede hacerse de inmediato.

**Criterio de aceptación.** Abrir un reporte no genera peticiones del navegador al dominio auditado; las previews corresponden exactamente a los bytes evaluados y tienen un presupuesto total probado.

### F-06 — El SVG exportado depende de un denylist incompleto

**Evidencia.** [`inspect.ts`](../src/lib/image/inspect.ts) busca patrones peligrosos mediante expresiones regulares, pero [`static-web.ts`](../src/lib/export-profiles/static-web.ts) copia `regular.sourceBuffer` y el SVG oscuro sin transformación al paquete final. No hay cobertura para referencias sin comillas, URLs protocol-relative, `data:`, `file:`, CSS `@import` ni combinaciones XML/CSS equivalentes.

**Impacto.** La frontera no termina en el preview de FavForge: el archivo se instala y se sirve desde el proyecto del usuario. Un filtro de texto que se pueda evadir no es una garantía suficiente para afirmar que ese SVG es seguro para redistribuir.

**Recomendación.** Elegir una política explícita: o rasterizar siempre y no exportar el original, o parsear XML y producir un SVG nuevo con allowlist de elementos, atributos, URL schemes y CSS admitidos. La segunda opción conserva el valor del favicon vectorial, pero necesita corpus adversarial y límites estructurales. No confiar en decodificar con `sharp` como sustituto del saneamiento del archivo que luego se copia.

**Criterio de aceptación.** El SVG exportado es una serialización saneada, no los bytes subidos; una batería de payloads adversariales no deja scripts, handlers, entidades, recursos externos ni URLs no admitidas.

### F-07 — El editor muestra errores pero permite generar igualmente

**Evidencia.** [`EditorShell.tsx`](../src/components/editor/EditorShell.tsx) calcula `appNameTooLong`, `manifestNameInvalid`, `manifestShortNameTooLong`, `basePathInvalid` y `versionInvalid`, pero el botón Generate no los considera. El usuario puede enviar el formulario y recibir después un error genérico de servidor. Los inputs visibles tampoco exponen de forma consistente `aria-invalid` y `aria-describedby`. Las reglas del cliente duplican solo una parte de los esquemas Zod: no comprueban todos los máximos.

El `basePathSchema` de [`settings.ts`](../src/lib/image/settings.ts) solo exige `/`, ausencia de espacios y de `://`; todavía acepta comillas, `<`, `>`, `?`, `#`, barras invertidas o segmentos `..`, aunque el valor se inserta en manifest y bloques HTML.

**Impacto.** Feedback tardío, accesibilidad incompleta y posibilidad de producir URLs o markup incorrectos a partir de una configuración formalmente válida.

**Recomendación.** Compartir validadores puros o ejecutar los esquemas compatibles en cliente, impedir el submit mientras haya errores, enfocar el primer campo inválido y asociar mensaje/campo semánticamente. Para `basePath`, aceptar una gramática pequeña de segmentos URL seguros, normalizar una sola barra final y rechazar query, fragment, backslash, quotes y dot-segments.

**Criterio de aceptación.** No sale ninguna petición con estado inválido; teclado y lector de pantalla identifican cada campo; cliente y servidor comparten casos límite y tests parametrizados.

### F-08 — Hay tres contratos de exportación compitiendo

**Evidencia.** El flujo real produce un paquete web-root universal y JSON con URLs firmadas. Sin embargo:

- [`idea.md`](../idea.md) todavía describe en el flujo y diseño de la ruta una respuesta ZIP directa y un perfil `nextjs`.
- [`README.md`](../README.md) aún afirma en secciones que la descarga es automática y, en el estado final, que solo existe el perfil Next.js.
- [`nextjs.ts`](../src/lib/export-profiles/nextjs.ts), [`index.ts`](../src/lib/export-profiles/index.ts) y seis definiciones de [`profiles.ts`](../src/lib/export-profiles/profiles.ts) permanecen probadas pero no forman parte de la ruta, que fuerza `static`.

**Impacto.** Aumenta el coste cognitivo y hace posible que tests o nuevas features se conecten al contrato equivocado. También crea una falsa impresión de soporte para perfiles no expuestos.

**Recomendación.** Confirmar como decisión canónica el paquete universal —es lo que indican las instrucciones actuales— y actualizar `idea.md`, README, E2E, nombres de tipos y comentarios. Eliminar el generador Next.js y los perfiles dormidos, o aislarlos detrás de una feature real con selector y contrato; no conservar ambas historias activas “por si acaso”. Centralizar la construcción de markup, hoy duplicada en `favicon-markup.ts` y `profiles.ts`.

**Criterio de aceptación.** Una búsqueda de `nextjs profile`, `automatic download` y `application/zip` no devuelve afirmaciones contradictorias; solo existe un camino de generación para cada capacidad pública.

### F-09 — El checker puede dar falsos negativos en sitios válidos

**Evidencia.** [`html.ts`](../src/lib/checker/html.ts) no procesa `<base href>` y compara `rel` como una cadena completa. [`check.ts`](../src/lib/checker/check.ts) elige el primer candidato por tipo y exige que `sizes` sea exactamente `96x96`; [`manifest.ts`](../src/lib/checker/manifest.ts) acepta un único token de tamaño. [`image.ts`](../src/lib/checker/image.ts) declara WebP en el tipo, pero no detecta su firma.

**Impacto.** Un sitio con varios candidatos, tokens `rel`, tamaños múltiples, base URL o un formato raster admitido por el navegador puede recibir un diagnóstico peor que su configuración real. La confianza en el checker depende más de evitar falsos negativos que de sumar un score visual.

**Recomendación.** Resolver `<base>` de forma segura, tokenizar `rel`/`sizes`/`purpose`, ordenar candidatos por evidencia y probar más de uno dentro del presupuesto. Separar “no comprobado por presupuesto/formato” de “inválido”. Completar o retirar el soporte WebP declarado. Crear fixtures de HTML realistas, no solo un icono ideal por categoría.

**Criterio de aceptación.** Una matriz de fixtures con múltiples links, base URL, manifest relativo, tamaños múltiples y assets alternativos produce el mismo diagnóstico estable sin superar el presupuesto.

### F-10 — La expiración solo se comprueba al montar el workspace

**Evidencia.** [`store.ts`](../src/lib/results/store.ts) rechaza un resultado vencido al leerlo, pero [`ReadyWorkspace.tsx`](../src/components/ready/ReadyWorkspace.tsx) no programa transición al estado expirado si la hora se cumple con la página abierta. El loading inicial es un `…` sin copy localizado ni estado semántico.

**Impacto.** Los botones pueden seguir visibles cuando las URLs ya caducaron y fallar sin explicación. Esto afecta especialmente a quien deja abierta la página para instalar después.

**Recomendación.** Programar un timer según `expiresAt`, mostrar cuenta regresiva discreta en los últimos minutos, desactivar acciones al vencer y ofrecer regenerar. Localizar y anunciar loading/expired. Tratar el error de descarga como estado recuperable.

**Criterio de aceptación.** Una prueba con reloj falso lleva el workspace de válido a expirado sin recargar y no deja enlaces activos.

### F-11 — Faltan mediciones para decidir cuándo escalar

**Evidencia.** La arquitectura exige medir duración, memoria, output y fallos antes de añadir workers, pero la implementación solo registra conteos del cron. No hay señal estructurada del tiempo de decode/render/upload, tamaño del ZIP, código de error del checker, uso del presupuesto o backlog de limpieza.

**Impacto.** No se puede saber si el flujo cumple la promesa de “pocos minutos”, si el límite actual es adecuado o si los cambios de infraestructura están justificados.

**Recomendación.** Añadir métricas agregadas y sin contenido de usuario: duración por etapa, tamaño y número de fuentes, píxeles, bytes de salida, códigos de error, assets revisados, redirects, expiraciones y cleanup. Crear alertas para p95/p99, tasa de 5xx/429 y objetos vencidos no eliminados. Para producto, medir de forma respetuosa el embudo upload → generate → ready → download/copy prompt.

**Criterio de aceptación.** Existe un dashboard mínimo con presupuesto y umbrales documentados; ninguna dimensión contiene URL, nombre de archivo, signed URL ni bytes subidos.

### F-12 — Configuración local y hardening incompletos

**Evidencia.** `.gitignore` permite `.env.example`, pero el archivo no existe; `package.json` no fija un rango de Node aunque CI usa Node 24; el lint no ignora worktrees de agentes; y `next.config.ts` no define una base de cabeceras de seguridad.

**Impacto.** Onboarding ambiguo, diferencias entre local/CI y menos defensa frente a contenido inesperado.

**Recomendación.** Añadir `.env.example` sin secretos con `BLOB_READ_WRITE_TOKEN`, `CRON_SECRET` y `SITE_URL`; fijar `engines.node` y, si se usa, un archivo de versión; ignorar artefactos de worktrees en herramientas; añadir `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y una CSP compatible con Next/Motion. Después de F-05, restringir `img-src` a mismo origen y Blob/data según la solución elegida. Sustituir el NUL literal de [`settings.test.ts`](../src/lib/image/settings.test.ts) por `\0`, porque hoy varias herramientas lo clasifican como archivo binario.

**Criterio de aceptación.** Un clon limpio puede configurarse siguiendo README + `.env.example`; lint no inspecciona artefactos; las cabeceras se verifican por prueba y en preview.

## Mejoras de producto posteriores al hardening

### 1. Hacer que el checker conduzca a una reparación

El reporte ya tiene findings estables. El siguiente paso útil es una CTA “Crear un paquete para corregirlo” que lleve al generador y explique qué categorías reparará FavForge. No conviene importar automáticamente el favicon remoto sin rediseñar la frontera de privacidad y confianza.

### 2. Convertir el health score en un resumen explicable

El score planeado debe derivarse de categorías visibles y pesos documentados, nunca reemplazar pass/warning/fail. Primero hay que resolver F-09; puntuar falsos negativos haría el producto menos confiable. Mostrar “qué subiría el score” es más valioso que el número aislado.

### 3. Añadir diagnósticos visuales accionables

FavForge puede diferenciarse detectando automáticamente arte demasiado cercano al borde maskable, bajo contraste aproximado en superficies claras/oscuras y pérdida de detalle a 16 px. Esos avisos deberían ser recomendaciones, no bloqueos, y usar exactamente la geometría de render final.

### 4. Publicar guías enfocadas en problemas reales

Las guías ya están en la visión y aprovechan el SEO recién añadido. Prioridad sugerida: favicon que no actualiza por caché, diferencias entre SVG/ICO/PNG, iconos maskable y migración desde una configuración existente. Cada guía debería enlazar a generator y checker, y validarse contra el output actual.

### 5. Decidir los perfiles por evidencia, no por código dormido

El paquete universal más el prompt de instalación puede cubrir más stacks con menos UI. Antes de reactivar perfiles específicos, medir qué instalaciones fallan y qué framework necesita realmente archivos distintos. Si Next.js merece un perfil, debe ser una capacidad visible de extremo a extremo, no una implementación paralela sin consumidor.

## Secuencia recomendada

### Etapa 1 — Release hardening

1. F-04: sincronizar E2E/lint y recuperar una señal verde.
2. F-03: límite agregado de request.
3. F-01: deadline real, redirect byte cap y pruebas del fetcher.
4. F-02: rate limits externos y verificación en staging.
5. F-08: cerrar deuda de contrato y documentación antes de seguir construyendo.

### Etapa 2 — Fronteras de confianza

1. F-05: previews same-origin e inmutables.
2. F-06: saneamiento estructural o rasterización explícita de SVG.
3. F-12: cabeceras y configuración reproducible.

### Etapa 3 — Confianza de usuario

1. F-07: validación compartida y accesible.
2. F-09: precisión del checker.
3. F-10: expiración y recuperación del workspace.
4. F-11: métricas y presupuestos.

### Etapa 4 — Crecimiento del producto

1. Reparación checker → generator.
2. Diagnósticos visuales.
3. Health score explicable.
4. Guías.
5. Perfiles adicionales solo si los datos los justifican.

## Quick wins de uno o dos días

- Añadir `.claude/worktrees/**` a los ignores de ESLint.
- Actualizar README/idea para que solo describan el paquete universal y el workspace.
- Bloquear Generate cuando hay validaciones conocidas y añadir `aria-invalid`.
- Validar el tamaño agregado antes de construir el request.
- Añadir `.env.example` y fijar la versión de Node.
- Reemplazar el NUL literal del test por `\0`.
- Añadir `referrerPolicy="no-referrer"` a previews como mitigación temporal.
- Añadir tests directos de `fetcher.ts`, aunque el refactor completo del deadline llegue después.

## Verificación ejecutada

| Comando | Resultado |
| --- | --- |
| `npm test` | Pasa: 28 archivos, 259 tests |
| `npm run typecheck` | Pasa |
| `npm run build` | Pasa; warning local de `metadataBase` sin `SITE_URL` |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilidades |
| `npm run lint` | Falla al recorrer `.claude/worktrees/**` |
| `npx eslint . --ignore-pattern '.claude/worktrees/**'` | Pasa |
| `npm run test:e2e` | Falla: 185 pasan, 109 fallan; WebKit carece de dependencias del host y hay expectativas/timeouts obsoletos en Chromium/Firefox |
| `git diff --no-index --check /dev/null docs/auditoria-mejoras-2026-08-12.md` | Sin errores de whitespace |

## Definición de “listo para tráfico real”

- Lint, unit, typecheck, build y E2E del flujo vigente están verdes en checkout limpio.
- Generate y checker tienen rate limit externo comprobado.
- El límite agregado de upload produce errores propios, no rechazos opacos de plataforma.
- El checker respeta un deadline absoluto y no carga recursos de terceros desde el navegador.
- Los SVG exportados pasan una política estructural verificable.
- `SITE_URL`, Blob y cron están configurados y monitorizados en producción.
- README, `idea.md`, tests y código describen un único contrato de generación.
