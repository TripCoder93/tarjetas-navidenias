# Tarjetas Navideñas con Código QR

Aplicación web en **Next.js 15 + Tailwind CSS v4 + Framer Motion + Supabase** para crear tarjetas navideñas digitales personalizadas con códigos QR imprimibles en PDF.

## Características principales

* **Estética "Nochebuena Elegante":** Fondo azul medianoche invernal (`#0B192C`), hoja navideña estilo pergamino (`#FDF8F0`), acentos carmesí (`#B91C1C`) y detalles dorado champán (`#D4AF37`).
* **Animación de apertura 3D:** Al escanear el QR, el familiar ve una tarjeta navideña cerrada con su nombre; al tocarla, se abre con destellos dorados, inicia la música navideña y despliega la carta.
* **Carrusel Polaroid con pie de foto:** De 0 a 5 fotos flexibles (recomendado 3 a 5), con una breve frase manuscrita debajo de cada fotografía y vista ampliada.
* **3 pistas navideñas libres de derechos:** *Noche de Paz*, *Jingle Bells* y *We Wish You a Merry Christmas* integradas en `public/audio/` con botón flotante *Play / Pause / Mute*.
* **Tarjetita individual en PDF (A6):** Al publicar o desde el dashboard, descarga automáticamente una tarjetita navideña (`105 × 148 mm`) lista para imprimir con el QR decorado.
* **Dashboard protegido por PIN:** Acceso privado en `/admin/login` con cookie firmada.
* **Demostración instantánea:** Visita `/t/demo` sin necesidad de conectar Supabase todavía.

---

## 1. Probar en local de inmediato

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) o ve directo a [http://localhost:3000/t/demo](http://localhost:3000/t/demo) para ver la experiencia completa de una tarjeta.

Para probar el acceso al dashboard en local, copia `.env.example` a `.env.local` y define tu `ADMIN_PIN` y `SESSION_SECRET`.

---

## 2. Conectar Supabase (Plan Gratuito)

1. Crea una cuenta y un proyecto nuevo gratuito en [supabase.com](https://supabase.com).
2. En el menú lateral entra a **SQL Editor → New query**.
3. Copia todo el contenido de [`supabase/schema.sql`](supabase/schema.sql), pégalo y haz clic en **Run**.
   * Esto crea las tablas `cards` y `card_photos`, activa RLS para proteger la privacidad de tus familiares y configura el bucket público `card-photos`.
4. Ve a **Project Settings → API Keys** y copia:
   * `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   * `Publishable key` (`sb_publishable_...`, opcional) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   * `Secret key` (`sb_secret_...`, nunca la expongas en el navegador) → `SUPABASE_SECRET_KEY` (también se acepta la legacy `SUPABASE_SERVICE_ROLE_KEY`)
5. Pega esos valores en tu archivo `.env.local` (basado en `.env.example`).

> **Nota sobre el plan gratuito de Supabase:** Los proyectos gratuitos se pausan tras **7 días sin actividad**. Si ocurre, puedes reactivarlo con un clic desde el panel de Supabase.

---

## 3. Desplegar en Vercel (Plan Gratuito)

1. Sube este repositorio a GitHub (asegúrate de **no** subir `.env.local`).
2. Entra a [vercel.com](https://vercel.com), haz clic en **Add New → Project** e importa el repositorio.
3. En **Environment Variables**, agrega las mismas variables de `.env.example`:
   * `ADMIN_PIN`
   * `SESSION_SECRET`
   * `NEXT_PUBLIC_SUPABASE_URL`
   * `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (opcional)
   * `SUPABASE_SECRET_KEY`
   * `NEXT_PUBLIC_SITE_URL` (coloca tu dominio final de Vercel, ej. `https://tarjetas-navidenias.vercel.app`, sin barra final)
4. Haz clic en **Deploy**. Una vez desplegado, entra a `https://tu-dominio.vercel.app/admin` con tu PIN para crear tarjetas y descargar los PDF con los QR definitivos.

---

## Scripts disponibles

* `npm run dev` — Inicia el servidor de desarrollo.
* `npm run build` — Compila la aplicación para producción.
* `npm run start` — Inicia la aplicación compilada.
* `npm run lint` — Verifica reglas de ESLint.
* `npm run generate-audio` — Regenera las 3 pistas navideñas WAV en `public/audio/`.
