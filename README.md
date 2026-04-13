# Venus Nails 💅

**Tarjeta de fidelidad digital para salones de belleza.**

Reemplaza las tarjetas físicas de sellos por una PWA elegante que funciona desde el celular — sin descargar nada. Las clientas acumulan sellos con cada visita y los canjean por servicios gratuitos.

---

## La idea

El problema clásico: la clienta pierde su tarjeta, la estilista no tiene forma de llevar el registro, y el programa de fidelidad muere en el olvido.

Venus Nails resuelve esto con una app web progresiva (PWA) que:
- La clienta guarda como ícono en su pantalla de inicio
- Funciona sin conexión para mostrar la tarjeta
- Se actualiza en tiempo real cuando la estilista agrega un sello
- No requiere cuenta, contraseña ni descarga — solo el número de teléfono

---

## Cómo funciona

### Flujo de la clienta

1. Escanea el QR físico del salón → entra a la app
2. Ingresa su número de teléfono (es su identificador único)
3. Si es la primera vez, escribe su nombre → se crea su tarjeta automáticamente
4. Ve su tarjeta con los sellos acumulados y un QR personal
5. Guarda la app en la pantalla de inicio como PWA
6. En cada visita, abre la app y muestra su QR a la estilista
7. Al escanear el QR, el sello aparece **en tiempo real** sin recargar la página

Cuando completa los sellos requeridos, la tarjeta muestra un estado especial de "servicio gratuito disponible" que la clienta le muestra a la estilista para canjearlo.

### Flujo de la estilista

1. Entra a `/admin` con su contraseña
2. Abre el escáner de cámara
3. Escanea el QR de la clienta → ve su nombre, teléfono y sellos actuales
4. Presiona **+ Sello** para agregar, o **Canjear** cuando tiene el premio completo
5. También puede ver la lista de todas las clientas con su progreso

---

## Stack técnico

| Capa | Tecnología |
|---|---|
| Framework | Next.js 14 (App Router) |
| Base de datos | Supabase (PostgreSQL) |
| Tiempo real | Supabase Realtime (WebSocket) |
| Estilos | Tailwind CSS |
| Tipografía | Cormorant Garamond + DM Sans |
| QR generación | `qrcode.react` |
| QR escaneo | `html5-qrcode` |
| PWA | `manifest.json` + Service Worker |

---

## Arquitectura de seguridad

- Las **escrituras de admin** (agregar sellos, canjear) van por una API Route de Next.js que valida la cookie de sesión antes de tocar la base de datos. Nunca se escribe directamente desde el cliente.
- El frontend usa la **anon key** de Supabase solo para leer los datos de la clienta y suscribirse al canal de tiempo real.
- Las operaciones de admin usan la **service role key** en el servidor, nunca expuesta al navegador.
- La ruta `/admin` está protegida por middleware de Next.js que verifica una cookie `admin_session`.

---

## Base de datos

```sql
-- Clientas
clients (
  id uuid primary key,
  phone text unique,            -- identificador de la clienta
  name text,
  stamps integer,               -- sellos actuales
  total_stamps_earned integer,  -- histórico total
  created_at timestamptz
)

-- Historial de eventos
stamp_events (
  id uuid primary key,
  client_id uuid → clients,
  type text,                    -- 'stamp' | 'redeem'
  created_at timestamptz
)
```

---

## Variables de entorno

```env
NEXT_PUBLIC_SUPABASE_URL=        # URL del proyecto Supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # Clave pública (anon)
SUPABASE_SERVICE_ROLE_KEY=       # Clave secreta de servidor
ADMIN_PASSWORD=                  # Contraseña del panel de estilista
STAMPS_REQUIRED=8                # Sellos para ganar el premio
NEXT_PUBLIC_SALON_NAME=Venus Nails
NEXT_PUBLIC_PRIMARY_COLOR=#c44dff
```

El nombre del salón, el color y la cantidad de sellos son configurables — el proyecto puede reutilizarse para cualquier negocio cambiando solo el `.env.local`.

---

## Instalación y uso

### 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/venus-nails.git
cd venus-nails
npm install
```

### 2. Configurar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com)
2. En el **SQL Editor**, ejecuta el contenido de `supabase/schema.sql`
3. Habilita Realtime en la tabla `clients`:
   ```sql
   ALTER PUBLICATION supabase_realtime ADD TABLE clients;
   ```
4. Agrega la política de INSERT para el rol anon:
   ```sql
   CREATE POLICY "clients_insert" ON clients FOR INSERT WITH CHECK (true);
   ```

### 3. Configurar variables de entorno

```bash
cp .env.local.example .env.local
# Edita .env.local con tus credenciales de Supabase
```

### 4. Correr en desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) para la tarjeta de clienta y [http://localhost:3000/admin](http://localhost:3000/admin) para el panel de estilista.

---

## Estructura del proyecto

```
venus-nails/
├── app/
│   ├── page.tsx                  # Tarjeta de clienta / formulario de teléfono
│   ├── layout.tsx                # Layout raíz con PWA metadata y fuentes
│   ├── globals.css               # Variables CSS, animaciones, estilos globales
│   ├── admin/
│   │   ├── page.tsx              # Panel de estilista (escáner + lista)
│   │   └── login/page.tsx        # Login del panel admin
│   └── api/
│       ├── stamp/route.ts        # POST — agregar sello o canjear
│       ├── admin-login/route.ts  # POST — autenticación del admin
│       └── admin-logout/route.ts # POST — cerrar sesión admin
├── components/
│   ├── StampCard.tsx             # Tarjeta visual con sellos y QR
│   ├── PhoneForm.tsx             # Formulario de ingreso por teléfono
│   ├── QRScanner.tsx             # Escáner de cámara (html5-qrcode)
│   └── ClientList.tsx            # Lista de clientas para el admin
├── lib/
│   ├── supabase.ts               # Cliente Supabase para el navegador
│   └── supabase-server.ts        # Cliente Supabase con service role (servidor)
├── middleware.ts                 # Protección de rutas /admin/*
├── public/
│   ├── manifest.json             # Configuración PWA
│   ├── sw.js                     # Service worker
│   └── icons/                    # Íconos de la PWA
└── supabase/
    └── schema.sql                # Schema SQL listo para ejecutar
```

---

## PWA

La app está configurada como PWA completa:
- `manifest.json` con nombre, íconos, `display: standalone` y `theme_color`
- Service worker con caché de activos estáticos y fallback offline
- Compatible con "Agregar a pantalla de inicio" en iOS y Android

---

Hecho con Next.js 14 + Supabase · Diseño por [Claude Code](https://claude.ai/code)
