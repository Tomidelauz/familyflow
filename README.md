# FamilyFlow

Gestor de gastos para una familia, un negocio o una sola persona. Cargás lo que se gasta, ponés un presupuesto y la app te muestra en qué se va la plata y cuánto queda del mes.

![Panel de FamilyFlow con los totales del mes, el presupuesto y los gastos por categoría](docs/dashboard.webp)

<sub>Las capturas usan datos de ejemplo.</sub>

## Qué hace

- **Panel del mes:** total gastado, ahorro, lo pagado y lo que falta pagar, con aviso cuando te acercás al presupuesto.
- **Gastos:** por categoría, por persona y por lugar, marcados como pagos o pendientes.
- **Gastos fijos:** alquiler, luz, internet. Los configurás una vez y los pasás a cada mes con un botón.
- **Presupuestos:** un total y límites por categoría, con la regla 50/30/20 como guía.
- **Análisis:** evolución de 12 meses, comparación con el mes anterior y tasa de ahorro.
- **Historial:** cada mes cerrado queda archivado con todos sus datos.

Al empezar elegís el tipo de cuenta (familia, empresa o personal) y las categorías cambian según eso.

![Pantalla de análisis con la evolución de gastos e ingresos](docs/analisis.webp)

## Con qué está hecho

| Parte | Tecnología |
| --- | --- |
| Interfaz | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Gráficos y animaciones | Recharts, Framer Motion |
| Estado | Zustand |
| Usuarios y base de datos | Supabase (PostgreSQL) |

La base tiene seguridad por fila (RLS): cada cuenta lee y escribe solamente sus propios datos.

## Probarlo en tu compu

Necesitás Node.js 20.9 o más nuevo y un proyecto de [Supabase](https://supabase.com).

1. Cloná el repo e instalá las dependencias.

   ```bash
   git clone https://github.com/Tomidelauz/familyflow.git
   cd familyflow
   npm install
   ```

2. En el **SQL Editor** de tu proyecto de Supabase, ejecutá [`supabase_schema.sql`](supabase_schema.sql).

3. Creá un archivo `.env.local` con los datos de tu proyecto.

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_publica
   ```

4. Arrancá la app y abrí `http://localhost:3000`.

   ```bash
   npm run dev
   ```

## Estructura

```
app/          Pantallas: inicio, gastos, fijos, presupuestos, análisis, historial, familia
components/   Piezas de la interfaz
contexts/     Sesión del usuario
lib/          Conexión con Supabase, lectura y guardado de datos
store/        Estado de la app
types/        Tipos de TypeScript
```

## Proyecto relacionado

[familyflow-whatsapp-bot](https://github.com/Tomidelauz/familyflow-whatsapp-bot) carga gastos y consulta el mes desde un chat de WhatsApp.

---

Hecho por [Tomás de la Uz](https://github.com/Tomidelauz).
