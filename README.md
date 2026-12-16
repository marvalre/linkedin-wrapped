# LinkedIn Wrapped

**[Create your own Wrapped →](https://marvalre.github.io/linkedin-wrapped/)** · [Marcelo’s personal example](https://marvalre.github.io/linkedin-wrapped/example.html)

1. Open [LinkedIn content analytics](https://www.linkedin.com/analytics/creator/content/), select your date range and click Export.
2. Choose the original .xlsx workbook on the site. No account on this site, coding tools or API keys required.
3. Swipe through your story, optionally add your name and download the automatically generated 4:5 PDF.

The generator runs in your browser. It never sends your workbook to the server. Keep private exports out of GitHub. The public example below includes extra information Marcelo collected separately, such as posting dates. The generator only uses what is in your workbook.

The personal analytics export needs consecutive daily dates and impressions. English is the reference format. Common Spanish headers and several other translations are recognized, but LinkedIn changes its formats. Use an English export if your headers are not supported. Company reports, single-post exports and account ZIP archives are different formats. Maximum workbook size is 5 MB.

### Develop locally

Run `npm ci`, then `npm run site` and serve only `docs/` with `python3 -m http.server 8000 --directory docs`. Run `node web/test.mjs` to test the parser. The static GitHub Pages site uses docs/ on main. The root files below are the original personal project, independent of the public generator.

---

# Marcelo · LinkedIn Wrapped 2026

Abre [Wrapped.html](Wrapped.html) descargado para ver la historia interactiva. Guarda [Marcelo-Wrapped.pdf](Marcelo-Wrapped.pdf) en la misma carpeta para usar el botón de descarga. El PDF 4:5 funciona por separado. Explore data permite seleccionar cualquiera de los 350 días. Las flechas y los gestos cambian de lámina.

## Qué medimos

Corte del 1 de enero al 16 de diciembre de 2026 inclusive. Diciembre está incompleto. La edición es una foto fija de @marvalre, en inglés como sus publicaciones personales. No es un producto de LinkedIn.

- Analytics → Content, periodo personalizado. La suma de los 350 días UTC coincide con Discovery. De 277,226 impresiones, 78% fueron fuera de la red. Alcance único del periodo de 115,084 miembros.
- El panel muestra 10,512 interacciones sociales y 19 visitas a enlaces. La suma coincide con las 10,531 interacciones del Excel. Se divide entre impresiones para calcular 3.80%. Los comentarios pueden incluir respuestas propias.
- Manage content hasta cruzar a diciembre de 2025. Hay 148 entradas Posted, incluidas colaboraciones, y 12 Reposted. Son fechas visibles en la interfaz. 130 días con posts, 32 posts con la palabra Claude en el texto visible. Se excluyen borrados o no visibles. TOP POSTS solo muestra hasta 50 por ranking. El 9 de junio lideró ambos rankings. El pico del 10 corresponde a toda la cuenta. La cercanía temporal no demuestra causalidad.
- Seguidores actuales y altas brutas proceden de FOLLOWERS. No hay serie de bajas. DEMOGRAPHICS contiene porcentajes redondeados. Las 3,924 conexiones son la foto de My Network. La fecha de registro figura en About this member.
- stats.js contiene por fila mes, día, impresiones, interacciones, altas y posts. Las cifras del panel y el texto editorial son específicos de este corte. Cambiar de año requiere revisar también el texto.

## Comparativa

El [anuncio oficial](https://www.linkedin.com/news/story/2025-year-in-review-8111642/), las [preguntas frecuentes](https://www.linkedin.com/help/linkedin/answer/a9499002), [Kevin Turner](https://www.linkedin.com/posts/president_keeprockinglinkedin-activity-7407426133274619904-_-1H) y la [transcripción de Sue Ellson](https://sueellson.com/blog/2025-linkedin-rewind-by-coauthor-studio-and-year-in-review/) documentan experiencias personalizadas. Las tarjetas dependían de la cuenta. Esta lista cubre las variantes que se pudieron verificar.

| Year in Review 2025 | Edición de Marcelo |
|---|---|
| Antigüedad, días de uso, percentil y horario de mayor actividad | Diciembre 2023. Días de publicación como medida propia. No hay datos globales ni de sesiones. |
| Cursos completados, certificados, aptitudes e hitos | Sin evidencia anual suficiente. Se cuenta la evolución temática del contenido. |
| Primera conexión, nuevas conexiones, persona con mayor interacción | Total actual verificado. Pendiente el histórico. La primera conservada puede diferir de la primera de la cuenta. Solo considerar actividad pública atribuible para la más activa. |
| Cambios de empleo de contactos y destinos | La empresa actual no demuestra un cambio. Sin historial verificable. |
| Premium, vistas de perfil, búsquedas, función más usada | No se obtuvo una serie anual verificable. |
| Posts, reacciones y comentarios recibidos, seguidores nuevos | Incluidos y separados por tipo y periodo. |
| Comentarios, reacciones y republicaciones hechos, reacción favorita aparte de Like | 12 republicaciones. Pendiente el resto del archivo. |
| Arquetipo y cierre para compartir | Historia de avatares a agentes y resumen final. Sin atribuir una clasificación oficial. |

El 16 de diciembre, [ANDROIDHASSAN/linkedin-wrapped](https://github.com/ANDROIDHASSAN/linkedin-wrapped) tenía 5 estrellas. Revisé sus nueve tarjetas, [cálculos](https://github.com/ANDROIDHASSAN/linkedin-wrapped/blob/HEAD/src/stats.js) y [reglas de personalidad](https://github.com/ANDROIDHASSAN/linkedin-wrapped/blob/HEAD/src/persona.js). Incluye mejor mes, post, seguidores, engagement, arquetipo e insignias. [LinkedIn Insights](https://github.com/belsterns/linkedin-insights) tenía 9 estrellas y combina tendencias y rankings. No se pudo confirmar cuál circulaba en LinkedIn. Esta edición une el historial de publicación con las curvas diarias, distingue acciones emitidas y recibidas, muestra la geografía y entrega un PDF y una vista local sin servidor.

## Reproducción

Con Chrome, Node y Python 3.11+ instalados, ejecuta npm ci y npm test. La prueba usa un ZIP sintético y verifica el calendario, el cambio de láminas, los anchos y los márgenes de impresión. npm run build regenera HTML y PDF. Para auditar la fuente opcional usa openpyxl, guarda el Excel como private/source.xlsx y ejecuta python3 data.py. La compilación normal solo requiere stats.js.

Para analizar el historial local usa python3 archive.py ruta/al/archivo.zip. Solo abre Connections, Comments, Shares y Reactions en inglés. No procesa mensajes. El resultado private/network.json contiene datos personales y se excluye del repositorio. Revisa las fechas y la cobertura antes de añadir métricas a la historia. Los enlaces a posts por sí solos no identifican a su autor de forma fiable.
