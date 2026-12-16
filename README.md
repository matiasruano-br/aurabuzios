# Aura Búzios — sitio web

Sitio estático y móvil primero para **Aura Búzios** (Armação dos Búzios, RJ): link-in-bio comercial, blog editorial y panel local de creación de posts. Sin framework, sin build step y sin backend.

- **Inicio:** hospedaje, transporte, paseos y eventos, con contacto directo a WhatsApp `+55 22 98814-6797`.
- **Blog:** `/blog/` y seis artículos en español, portugués e inglés.
- **Admin local:** `/admin/` para generar borradores con OpenRouter, agregar imágenes, revisar y aprobar publicaciones locales.

## Estructura

```text
index.html                 # Link-in-bio principal
blog/
  index.html               # Índice del blog
  assets/
    articulo.css           # Estilos compartidos de artículos
    articulo.js            # Datos, idiomas y renderer de artículos
  <slug>/
    index.html             # Página ligera por artículo
admin/
  index.html               # Panel editorial local
assets/
  og-image.svg             # Imagen para previews sociales
404.html                   # Página de error
.github/workflows/
  deploy-pages.yml         # Despliegue a GitHub Pages
```

## Desarrollo local

No requiere instalación. Servir la raíz con cualquier servidor estático:

```bash
python -m http.server 4173 --bind 127.0.0.1
```

Abrir:

- `http://localhost:4173/`
- `http://localhost:4173/blog/`
- `http://localhost:4173/admin/`

## Publicación en GitHub Pages

1. Crear un repositorio en GitHub.
2. Inicializar Git en esta carpeta y subir la rama `main`:

   ```bash
   git init -b main
   git add .
   git commit -m "Publicar sitio Aura Búzios"
   git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
   git push -u origin main
   ```

3. En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Esperar el workflow **Deploy to GitHub Pages**.

El workflow incluido desplegará el sitio en cada push a `main`.

## Antes de publicar con dominio final

Los metadatos sociales y el canonical ya apuntan a `https://matiasruano-br.github.io/aurabuzios`, la URL actual de GitHub Pages. Si se configura un dominio propio, hay que reemplazarla en:

- `seo/site.config.json` (`baseUrl`, y después correr `sitemap.mjs`)
- `index.html`
- `blog/index.html`
- `blog/<slug>/index.html`
- `404.html` si luego se agregan metadatos sociales

También conviene reemplazar las imágenes externas de Unsplash por archivos propios optimizados. El placeholder actual facilita verificar dominio y previews antes del lanzamiento privado, pero no debe quedar en producción.

## Personalización rápida

### WhatsApp

El número vive en los objetos de configuración/render de:

- `index.html`
- `blog/index.html`
- `blog/assets/articulo.js`
- `admin/index.html`

Mantenerlo sincronizado en todos los lugares.

### Textos e idiomas

El sitio es trilingüe (ES por defecto, PT y EN). Los textos están en objetos `i18n` dentro de cada página y en `blog/assets/articulo.js`.

### Imágenes

Las imágenes actuales son externas de Unsplash. Para producción, descargar versiones propias, optimizarlas (WebP cuando sea posible) y guardarlas en una carpeta de assets. Reemplazar las URLs en `blog/assets/articulo.js`, en el índice y en el panel si aplica.

## Panel `/admin`

El panel no tiene login por ahora. Sirve para:

1. Pegar una clave de OpenRouter —no se guarda—.
2. Escribir un tema y generar un borrador trilingüe.
3. Agregar la imagen principal por URL HTTPS o archivo.
4. Revisar y aprobar.

**Importante:** el panel actual guarda borradores y publicaciones en `localStorage` del navegador. Esto permite trabajar y previsualizar localmente, pero **no publica cambios para todos los visitantes**. Para publicación pública real hay que conectar un almacenamiento/backend o generar los archivos del blog y desplegarlos con GitHub Pages.

No exponer el panel en producción sin autenticación si luego se conecta a un backend con capacidad de escritura.

## Seguridad y mantenimiento

- No versionar claves ni archivos `.env`.
- Mantener `.claude/` fuera del repositorio (ya está en `.gitignore`).
- Revisar enlaces externos y metadatos al cambiar el dominio.
- Las publicaciones del panel en `localStorage` son locales por diseño.

## Licencia/contenido

Contenido editorial e imágenes de ejemplo incluidos para desarrollo. Reemplazar imágenes y textos provisorios antes de cualquier uso comercial definitivo.

Publicación automática desde la rama `main` (GitHub Pages — Deploy from a branch).
