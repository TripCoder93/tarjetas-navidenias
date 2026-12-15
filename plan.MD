# Plan de Proyecto: Tarjetas Navideñas con Código QR

## 1. Resumen del Proyecto

Aplicación web para crear, administrar y compartir tarjetas navideñas digitales personalizadas asociadas a códigos QR imprimibles para regalar a familiares.

### Flujo principal
1. **Administración (privada):** Accedes al panel con tu **PIN secreto**, creas una tarjeta (nombre del familiar, título, dedicatoria, fotos flexibles de 0 a 5 con pie de foto y pista navideña) y la publicas.
2. **Impresión física:** Al publicar o desde el dashboard, descargas automáticamente una **tarjetita navideña individual en PDF (formato A6) lista para imprimir** con el código QR decorado.
3. **Experiencia del familiar (móvil):** El familiar escanea el código QR desde su celular, ve una **animación de una tarjeta navideña cerrada abriéndose** con destellos dorados y, al abrirse, se despliega una **hoja navideña estilo pergamino** con el mensaje, un **carrusel de fotos estilo Polaroid** con frase al pie, **música navideña de fondo** (con control *Play / Mute*) y la firma fija: *"De parte de André, Sindie y Nala"*.
4. **Demostración inmediata:** Ruta `/t/demo` funcional sin necesidad de conectar Supabase primero.

---

## 2. Stack Tecnológico y Arquitectura de Hosting (Plan Gratuito)

| Capa | Tecnología | Rol |
| :--- | :--- | :--- |
| **Framework** | **Next.js 15** (App Router + TypeScript) | Rutas públicas (`/t/[slug]`, `/t/demo`), dashboard (`/admin`), API Routes y optimización de imágenes. |
| **Estilos** | **Tailwind CSS v4** | Diseño responsive *mobile-first*, paleta fija azul medianoche y utilidades tipográficas. |
| **Animaciones** | **Framer Motion** + `<canvas>` | Apertura 3D de la tarjeta navideña, transición a la hoja pergamino, carrusel táctil y nieve cayendo suavemente en canvas. |
| **Base de datos y archivos** | **Supabase** (PostgreSQL + Storage) | Almacenamiento de tarjetas, orden/pies de foto e imágenes en plan gratuito. |
| **Despliegue** | **Vercel** (Plan Hobby gratuito) | Hosting con HTTPS automático (indispensable para lectura de QR y reproducción de audio en navegadores móviles). |
| **QR y PDF imprimible** | `qrcode` + `jspdf` | Generación de QR de alta resolución y tarjeta individual A6 (`105 × 148 mm`) vectorial/nítida lista para imprimir. |

> **Nota sobre el plan gratuito de Supabase:** Los proyectos en el tier gratuito se pausan automáticamente tras **7 días consecutivos sin actividad**. Durante diciembre habrá visitas frecuentes al probar y compartir las tarjetas; si pasa una semana sin uso, basta con reactivar el proyecto desde el panel de Supabase.

---

## 3. Diseño Visual, Paleta y Experiencia del Familiar ("Nochebuena Elegante")

### Paleta de colores (Fija)
* **Fondo principal (fijo):** Azul medianoche invernal (`#0B192C`).
* **Hoja navideña / Contenido:** Crema cálido / Pergamino (`#FDF8F0`) con texto en carbón oscuro (`#1E2421`) para lectura cómoda.
* **Acentos primarios:** Rojo baya / Carmesí (`#B91C1C`) para botones principales, sellos y etiquetas.
* **Detalles mágicos:** Dorado champán (`#D4AF37`) para marcos, íconos, destellos y filigranas.

### Tipografía propuesta
* **Títulos y dedicatorias:** Tipografía editorial elegante con serifa (`Playfair Display`).
* **Cuerpo de texto y controles:** Tipografía limpia y legible en pantallas pequeñas (`Plus Jakarta Sans`).
* **Pies de foto Polaroid y firma manuscrita:** Tipografía manuscrita cálida (`Caveat`).

### Flujo animado en 2 etapas al abrir el QR (`/t/[slug]`)
1. **Etapa 1 — Portada de tarjeta cerrada:**
   * Fondo azul medianoche (`#0B192C`) con copos de nieve cayendo suavemente en `<canvas>` y luces navideñas sutiles en la parte superior.
   * En el centro, una **tarjeta navideña cerrada** decorada con borde dorado champán, detalles festivos y un sello de lacre rojo carmesí con el texto *"Para [Nombre]"* y el llamado *"Toca para abrir tu regalo"*.
2. **Etapa 2 — Apertura y Hoja Navideña:**
   * Al tocar la tarjeta, se ejecuta la **animación de apertura 3D** acompañada de destellos dorados.
   * **Inicio de música navideña:** El toque inicial del usuario desbloquea el audio en iOS/Android de forma nativa, iniciando la pista elegida suavemente al abrirse la tarjeta.
   * Se despliega una **hoja navideña estilo pergamino** (`#FDF8F0`) que presenta:
     * Encabezado festivo y mensaje personalizado.
     * **Carrusel flexible de 0 a 5 fotos con estilo Polaroid** (recomendado 3 a 5 fotos; cada foto con borde blanco tipo instantánea, ligera inclinación orgánica, **pie de foto con breve frase**, deslizamiento táctil, vista ampliada y navegación intuitiva).
     * Firma fija elegante: *"De parte de André, Sindie y Nala"*.
     * **Control flotante de audio** (*Play / Pause / Mute*) discreto y siempre accesible.

### Pistas navideñas incluidas (libres de derechos)
3 pistas instrumentales de dominio público integradas en `public/audio/`:
1. `noche-de-paz.wav` — *Noche de Paz*
2. `jingle-bells.wav` — *Jingle Bells*
3. `feliz-navidad.wav` — *We Wish You a Merry Christmas*

### Rendimiento y accesibilidad
* Enfoque **mobile-first** pensando en que casi todos los familiares abrirán el enlace desde el celular.
* Compresión ligera de fotos en navegador al subir y renderizado optimizado.
* Soporte para `prefers-reduced-motion` para suavizar o simplificar animaciones en dispositivos que así lo configuren.

---

## 4. Modelo de Datos y Almacenamiento (Supabase)

### Tabla `cards`
| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Identificador único interno. |
| `slug` | `text` (`unique`) | Identificador con código corto usado en la URL (ej. `tia-maria-4k9x`). |
| `recipient_name` | `text` | Nombre del familiar destinatario. |
| `title` | `text` | Encabezado de la tarjeta (ej. *"¡Feliz Navidad!"*). |
| `message` | `text` | Mensaje o dedicatoria personalizada. |
| `music_track` | `text` | Identificador de una de las 3 pistas incluidas (`noche-de-paz`, `jingle-bells`, `feliz-navidad`). |
| `is_published` | `boolean` | Estado de publicación (`true` por defecto al publicar). |
| `created_at` | `timestamptz` | Fecha de creación. |
| `updated_at` | `timestamptz` | Última actualización. |

*(La firma `"De parte de André, Sindie y Nala"` y el fondo `#0B192C` son constantes en la aplicación, por lo que no requieren columnas por tarjeta).*

### Tabla `card_photos`
| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Identificador único de la foto. |
| `card_id` | `uuid` (FK -> `cards.id`, `ON DELETE CASCADE`) | Relación con la tarjeta. |
| `storage_path` | `text` | Ruta del archivo dentro del bucket de Storage. |
| `public_url` | `text` | URL pública optimizada para renderizado. |
| `caption` | `text` (opcional) | Breve frase mostrada debajo de la foto Polaroid. |
| `sort_order` | `integer` | Posición de la foto dentro del carrusel. |

### Bucket de Supabase Storage
* **`card-photos`**: Lectura pública para mostrar las fotografías en las tarjetas; las subidas, reemplazos y eliminaciones se ejecutan únicamente desde el servidor autenticado.

---

## 5. Seguridad y Protección del Dashboard por PIN

* **Variables de entorno en servidor** (`.env.local` en local y Environment Variables en Vercel):
  * `ADMIN_PIN`
  * `SESSION_SECRET`
  * `NEXT_PUBLIC_SUPABASE_URL`
  * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  * `SUPABASE_SERVICE_ROLE_KEY`
  * `NEXT_PUBLIC_SITE_URL`
* **Autenticación (`/admin/login`):**
  * Valida el `ADMIN_PIN` exclusivamente en el servidor mediante comparación en tiempo constante.
  * Aplica control contra intentos fallidos repetidos (rate limiting en memoria).
  * Emite una cookie firmada con HMAC-SHA256 (`HttpOnly`, `Secure` en producción, `SameSite=Lax`).
* **Protección de rutas y mutaciones:**
  * `src/middleware.ts` intercepta todas las rutas `/admin/*` (excepto `/admin/login`) y redirige si no hay sesión válida.
  * Cada API Route administrativa vuelve a verificar la sesión en el servidor.
* **Políticas RLS en Supabase:**
  * RLS habilitado sin acceso público de escritura ni listado masivo.
  * El servidor Next.js opera mediante `SUPABASE_SERVICE_ROLE_KEY`, consultando en público únicamente la tarjeta publicada que coincida con el `slug` solicitado.

---

## 6. Mapa de Rutas y Estructura del Proyecto

### Mapa de rutas
* `/` — Portada navideña mínima y elegante (sin listar tarjetas de familiares; incluye enlace a `/t/demo` y acceso discreto a `/admin`).
* `/t/demo` — Tarjeta de demostración interactiva funcional sin necesidad de Supabase.
* `/t/[slug]` — Página pública personalizada para cada familiar.
* `/admin/login` — Pantalla de ingreso con PIN secreto.
* `/admin` — Dashboard con listado de tarjetas, buscador, guía de conexión si falta Supabase y acciones rápidas (ver, copiar URL, descargar PDF con QR, editar, eliminar).
* `/admin/nueva` — Formulario para crear tarjeta, subir y ordenar de 0 a 5 fotos con pie de foto, escuchar/elegir pista y publicar.
* `/admin/[id]/editar` — Formulario para editar contenido, reordenar/cambiar fotos, regenerar PDF y actualizar estado.

### Estructura de carpetas
```text
scripts/
└── generate-audio.py      # Generador de las 3 pistas navideñas WAV
supabase/
└── schema.sql             # Tablas, índices, RLS y bucket card-photos
public/
├── audio/                 # 3 pistas navideñas libres de derechos (.wav)
└── demo/                  # 3 ilustraciones navideñas SVG para /t/demo
src/
├── middleware.ts
├── app/
│   ├── page.tsx
│   ├── t/demo/ -> [slug]/page.tsx
│   ├── t/[slug]/page.tsx
│   ├── api/
│   │   ├── auth/{login,logout}/route.ts
│   │   └── admin/{cards,upload}/...
│   └── admin/
│       ├── login/page.tsx
│       └── (protected)/
│           ├── layout.tsx
│           ├── page.tsx
│           ├── nueva/page.tsx
│           └── [id]/editar/page.tsx
├── components/
│   ├── card/              # Nieve, luces, tarjeta 3D, hoja pergamino, carrusel Polaroid, audio
│   ├── admin/             # Dashboard, formulario de tarjetas, gestor de fotos
│   └── qr/                # Vista previa y descarga de tarjetita individual A6 en PDF
└── lib/
    ├── constants.ts       # Firma fija, pistas musicales, tarjeta demo
    ├── types.ts
    ├── slug.ts            # Generador de slugs con código corto de 4 caracteres
    ├── auth/session.ts    # Validación de PIN y cookie HMAC-SHA256
    ├── supabase/admin.ts  # Cliente server-side y repositorio CRUD
    └── pdf/generateQrCardPdf.ts
```

---

## 7. Generador de Tarjetita Navideña Individual con QR (PDF)

Al publicar una tarjeta (y disponible en cualquier momento desde el dashboard):
* Se genera automáticamente una **tarjetita navideña individual en PDF (formato A6: `105 × 148 mm`)** lista para imprimir y entregar junto al regalo.
* **Diseño:** Fondo azul medianoche (`#0B192C`), marco doble dorado (`#D4AF37`), insignia carmesí (*"FELIZ NAVIDAD"*), texto personalizado *"Escanea tu regalo navideño, [Nombre]"*, recuadro pergamino con QR de alta resolución (`errorCorrectionLevel: 'H'`) y la firma *"De parte de André, Sindie y Nala"*.
* **Previsualización:** Modal en pantalla con vista previa fiel antes de descargar el archivo `tarjeta-navidad-<slug>.pdf`.

---

## 8. Plan de Implementación por Fases

1. **Base e Infraestructura:** Inicialización de Next.js 15 + Tailwind CSS v4 + Framer Motion + Supabase + `qrcode` + `jspdf`, `.env.example` y `supabase/schema.sql`.
2. **Assets Locales:** Generación de las 3 pistas musicales en `public/audio/` y 3 ilustraciones demo en `public/demo/`.
3. **Autenticación por PIN y APIs:** Cookie HMAC-SHA256, `middleware.ts` y API Routes para login, tarjetas y carga de fotos.
4. **Experiencia Pública Navideña (`/t/[slug]` y `/t/demo`):** Nieve en canvas, luces navideñas, tarjeta 3D que se abre al tocar, hoja pergamino, carrusel Polaroid con pie de foto, música navideña y firma fija.
5. **Dashboard y Generador PDF:** Panel `/admin` con guía de conexión pendiente si falta Supabase, CRUD completo con compresión ligera de imágenes y descarga de tarjetita individual A6 en PDF.
6. **Documentación y Verificación:** `README.md` con guía paso a paso de Supabase + Vercel, `npm run lint`, `npm run build` y prueba de rutas HTTP.

---

## 9. Decisiones Confirmadas

1. **Cuentas aún no creadas:** Todo queda listo con `supabase/schema.sql`, `.env.example` y `README.md` para conectar tus credenciales cuando las crees, además de una demo local funcional en `/t/demo`.
2. **Música navideña:** Selección entre **3 pistas instrumentales libres de derechos** integradas en la app (*Noche de Paz*, *Jingle Bells*, *We Wish You a Merry Christmas*).
3. **Formato de impresión:** **Tarjeta individual** A6 (`105 × 148 mm`) en PDF lista para imprimir.
4. **Color de fondo fijo:** **Azul medianoche invernal (`#0B192C`)** en toda la experiencia.
5. **Formato del `slug`:** Nombre normalizado + **código corto aleatorio de 4 caracteres** (ej. `tia-maria-4k9x`) para privacidad entre familiares.
6. **Remitente / Firma fija:** Todas las tarjetas muestran **`De parte de André, Sindie y Nala`**.
7. **Pie de foto Polaroid:** Cada foto permite agregar una **breve frase** debajo de la imagen.
8. **Cantidad de fotos flexible:** De **0 a 5 fotos** (con recomendación visual de 3 a 5 fotos).
