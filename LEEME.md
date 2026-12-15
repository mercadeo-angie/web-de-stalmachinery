# STAL Machinery

Sitio en Astro y Tailwind con catálogo trilingüe y administración. La portada y las fichas leen el inventario guardado en D1. Las fotografías agregadas desde el panel se guardan en R2.

La página de inicio presenta la historia de STAL en inglés (`/`), alemán (`/de/`) y español (`/es/`). La ruta anterior `/en/` sigue disponible.

## Portada y comparación

El carrusel manual muestra las bombas con fotografía. Sus controles admiten toque, clic y las teclas de flecha, Inicio y Fin. Las máscaras de `public/assets/masks/` corresponden a las imágenes originales. Al sustituir una imagen en el panel, el carrusel muestra la foto completa sin recortarla con la silueta anterior.

El catálogo mantiene `?category=pumps#products` y añade `?category=boom-pumps#products` y `?category=stationary-pumps#products`. Se pueden comparar hasta tres equipos de una familia. Los valores destacados proceden de las fichas y se seleccionan por el nombre inglés del parámetro en `worker/render.js`. Si cambia el nombre de un parámetro, revise también esa selección.

Los botones de cotización abren la aplicación de correo con el modelo en el asunto. El sitio no envía correos de forma automática. El escenario de obra de la portada es ilustrativo. Las fotografías de los equipos proceden del catálogo.

## Testimonios de muestra

Los ejemplos solo aparecen en desarrollo local y en la vista previa de usuarios con sesión iniciada. Para revisarlos, abra `/?preview=1#testimonials`, `/de/?preview=1#testimonials` o `/es/?preview=1#testimonials`. La portada normal los omite incluso si se inicia sesión.

Los nombres, cargos, textos y la etiqueta de cada idioma están en `testimonials` dentro de `src/content/{en,de,es}.json`. Antes de publicar testimonios, sustituya los tres ejemplos por textos autorizados, actualice la etiqueta y revise la condición de vista previa en `worker/index.js` junto con las pruebas de visibilidad de `scripts/test-catalog.mjs`.

La imagen de la sección de historia combina la fotografía de catálogo de la SP100 con un fondo de nave industrial generado para la web.

## Administrar el catálogo

Abra `/admin/` en inglés, `/de/admin/` en alemán o `/es/admin/` en español e inicie sesión con la cuenta propietaria configurada para STAL. Desde el inventario puede buscar un modelo, agregar equipos, asignarlos a una categoría, editar sus textos y características en los tres idiomas, gestionar su galería y eliminar registros. La primera imagen es la portada. Los cambios guardados se reflejan al volver a abrir o actualizar el catálogo. Las acciones de eliminación requieren confirmación.

## Desarrollo local

Instale Node.js 22.23.4 o posterior y ejecute estos comandos desde la carpeta del proyecto.

```sh
npm ci
npm run dev
```

El servidor compila Astro y ejecuta el Worker con D1 y R2 locales. En un equipo personal, el comando muestra una dirección de acceso al panel de pruebas limitada al servidor de loopback. Los datos locales se conservan en `.stal-local/`. Reinicie el comando para recompilar después de editar el código.

Para compilar y ejecutar la prueba de integración sobre un inventario temporal:

```sh
npm run build
node scripts/test-catalog.mjs
```

## Archivos principales

- `src/components/Admin.astro`, `src/content/admin.js`, `public/admin.js` y `public/admin.css` definen el panel y sus tres idiomas.
- `worker/manage.js` valida las operaciones y guarda los registros y las imágenes. `worker/render.js` presenta el catálogo en la web.
- `src/content/en.json`, `src/content/de.json` y `src/content/es.json` contienen el contenido institucional y los textos iniciales de los tres equipos de concreto. Las categorías están en `src/content/categories.js` y los cargadores frontales en `worker/loaders.js`. El panel es la fuente de los cambios posteriores.
- `src/lib/equipment.ts` contiene el correo de cotizaciones. `db/schema.ts` y `drizzle/` definen el esquema persistente y sus migraciones.
- `public/assets/` contiene fotografías iniciales, fuentes y recursos de marca.

## Publicación

`npm run build` genera el Worker en `dist/server/index.js`. El despliegue utiliza los enlaces D1 `DB` y R2 `BUCKET` declarados en `.openai/hosting.json` y las migraciones de `drizzle/`. El servicio de alojamiento autentica la sesión. El servidor autoriza la administración comprobando la identidad y el correo de la sesión contra la variable privada `STAL_ADMIN_EMAIL`. Mantenga ese valor en la configuración del alojamiento.

## Google Analytics 4

La integración se activa al configurar `PUBLIC_GA_MEASUREMENT_ID` y volver a compilar. Puede dejarse vacío.
