# JB NOVA · Panel Base — instalación para un cliente nuevo

Un panel por cliente: mismo código para todos, datos y configuración propios.
Tiempo estimado: 10–15 minutos si ya tenés los datos del cliente (probado en una instalación de prueba el 23/11/2026).

## Antes de empezar
- Una cuenta de Google donde vivirán los datos del cliente (idealmente la del cliente).
- Una cuenta de Cloudflare para publicar la web (puede ser la de JB NOVA, un Worker por cliente).
- Logo del cliente (PNG), color de marca, WhatsApp, RIF, Instagram.

## 1. Backend (Google Sheets + Apps Script)
1. Crear una planilla nueva de Google Sheets con el nombre del cliente.
2. Extensiones → Apps Script. Borrar lo que haya y pegar todo `02-backend/Code.gs`. Guardar.
3. Elegir la función `setup` y tocar **Ejecutar**. Aceptar los permisos (Configuración avanzada → Ir al proyecto → Permitir). Crea las hojas (Productos, Pedidos, Clientes, Agenda, Gastos, Cierres, Config, Resumen) y 4 productos de ejemplo. Debe terminar con "Se completó la ejecución" y sin errores.
4. (Recomendado) Configuración del proyecto → Propiedades del script → agregar `MASTER_KEY` con la clave maestra de JB NOVA. Así la clave nunca queda escrita en el código.
5. Implementar → Nueva implementación → tipo **Aplicación web** · Ejecutar como: **Yo** · Quién tiene acceso: **Cualquier persona**. Copiar la URL que termina en `/exec`.

## 2. Web
1. Abrir `01-web/index.html` y `01-web/mayorista/index.html` (son el mismo archivo) y pegar la URL en la línea `const API_URL = "";`. Mientras esté vacía, la web funciona en modo demo.
2. Reemplazar `icon-nav.png` (cuadrado, para el panel y la pestaña) y `logo-claro.png` (logo sobre fondo blanco, para la nota) por los del cliente. `pagos.jpg` es opcional: si no está, no se muestra.
3. Publicar la carpeta `01-web` en Cloudflare (Workers & Pages → subir carpeta). Si el cliente no contrató catálogo mayorista, se puede omitir la carpeta `mayorista`.

## 3. Configurar desde el panel (sin tocar código)
Entrar a `tu-sitio/#panel` con la clave `1234` y, en **Ajustes**:
1. Cambiar la clave del panel.
2. Datos del negocio: nombre, razón social, RIF, correo, Instagram, TikTok, frase corta, ciudad, color principal y link del logo para la nota (imagen subida a Drive y compartida, o cualquier link directo).
3. Tasa del día, WhatsApp, formas de entrega y de pago.
4. **Módulos activos**: tienda en línea, catálogo mayorista, ventas a crédito con cuotas, productos con sabores. Se activa solo lo que el cliente contrató.
5. En Inventario, borrar los productos de ejemplo y cargar los reales.

## 4. Pruebas antes de entregar
- Hacer un pedido de prueba desde la tienda y otro desde el panel (Nuevo pedido). Revisar la nota de entrega en PDF.
- Registrar un gasto y hacer un cierre de caja.
- Eliminar los pedidos de prueba (Pedidos → Eliminar pedido) para que el stock vuelva a su valor.

## Qué cambia por cliente / qué no
- **Cambia**: Ajustes del panel, logos, URL del backend, productos.
- **No cambia**: el código. Si hay que arreglar o mejorar algo, se hace en esta base y luego se actualiza cada instalación (pegar `Code.gs` nuevo y crear una versión nueva de la implementación; reemplazar `index.html` conservando su `API_URL`).

## Cómo verificar el backend antes de la web
Con la URL `/exec` (desde el navegador o una herramienta) se puede probar enviando un POST de texto con `{"action":"catalog"}`: debe devolver `ok:true` con los 4 productos. La acción del panel para cargar todo es `load` con el campo `pin`.

## Historial de correcciones de esta versión
- Corregido: `setup` fallaba por falta del formato de la hoja Agenda.
- Cambiado: el prefijo de código de producto ahora es `P-` (antes tenía el de otro cliente).
- Probado: catálogo, pedido con nota PDF y marca, PIN incorrecto rechazado, mayorista solo efectivo, gasto y cierre de caja con fondo inicial.
- Pendiente: probar la web conectada en vivo contra un backend recién instalado.

## Notas
- La clave maestra de JB NOVA no está en ningún archivo de esta carpeta.
- Esta base se generó a partir del sistema entregado a Promediven. No contiene sus datos, logos ni credenciales.

## Caja de mostrador (kioscos, almacenes) · usuarios y turnos
Módulo opcional para negocios que venden en el mostrador con varios cajeros.
- **Instalación nueva**: `setup` ya crea las hojas `Usuarios` y `Turnos`.
- **Instalación existente**: pegar el `Code.gs` nuevo y ejecutar una vez `actualizarKiosco` (agrega las hojas y columnas nuevas sin borrar nada).
- En **Ajustes → País y caja**: elegir 🇦🇷 Argentina (pesos, sin tasa BCV ni Bs) o 🇻🇪 Venezuela, y activar **Caja de mostrador**.
- En **Ajustes → Usuarios de caja**: crear un usuario por cajero con su PIN (4 a 8 números). El dueño sigue entrando con la clave del panel.
- Formas de pago para Argentina sugeridas: `Efectivo, Mercado Pago, Transferencia, Débito, Crédito`. Las que dicen "Efectivo" cuentan para el arqueo.
- Para lector de código de barras: cargar el código de barras en el campo **Código** del producto. En Vender se escanea y se agrega solo; con la búsqueda vacía, Enter cobra.

Cómo funciona:
- El cajero entra con su PIN y ve solo **Vender**, **Mi turno** y **Precios** (no ve costos ni ganancias).
- Abre su turno con el efectivo inicial, vende, registra salidas de caja (ej. pago a proveedor) y al final cierra contando el efectivo: el sistema muestra si sobra o falta.
- Hay un solo turno abierto a la vez: el siguiente cajero no puede vender hasta que el anterior cierre.
- El dueño ve todo: puede vender, cerrar cualquier turno y ver el historial de turnos con diferencias.
- Demo: `demo-kiosco/` (Kiosco El Faro, datos inventados). PIN dueño 1234 · cajeros 1111, 2222, 3333.

## Novi en el panel y reportes al dueño

- Novi aparece solo para el **dueño** cuando la caja de mostrador está activa. Responde ventas, turnos, cierres con faltantes, cajeros, stock, precios por código, horarios pico, ganancia por producto y proyección del mes.
- **Ajustes → Reportes de Novi:** cargar el Gmail del dueño y su WhatsApp.
  - Correo al cerrar cada turno (automático).
  - Resumen del día anterior todas las mañanas: en el editor de Apps Script ejecutar **una vez** `instalarReportes` y aceptar los permisos de Gmail (hora en `HORA_REPORTE`, 7 hs por defecto).
  - A pedido desde Novi: "Mandar reporte" → correo (hoy, ayer o semana) o WhatsApp (abre el mensaje listo para enviar).
- Si editás `01-web/novi-panel.js` o `novi-avatar.js`, volvé a copiarlos dentro de `index.html` entre `NOVI:INICIO` y `NOVI:FIN`.

## Caja con arqueo (kiosco)

- Solapa **Caja**: arqueo por billetes ($20.000 a $10 + monedas), control automático (vendido − Mercado Pago/otros = efectivo; + inicial − gastos en efectivo − retiros = debería haber) y diferencia.
- Al cerrar: "Se lleva la dueña" y "Queda en caja": eso queda como efectivo inicial del próximo turno.
- Mercado Pago y otros medios se acumulan; bajan solo cuando la dueña registra un retiro.
- Gastos cargados en Gastos con pago Efectivo (fecha de hoy) se descuentan del turno abierto.
- Instalaciones existentes: ejecutar `actualizarKiosco` (crea la hoja Movimientos y las columnas nuevas de Turnos).

## Gastos y proveedores (AR)

- Gastos en pesos, con filtro desde/hasta (hoy, semana, mes, mes pasado) y totales por categoría, forma de pago y proveedor.
- Agenda de proveedores (qué trae, WhatsApp, días que viene, notas); cada gasto puede asignarse a un proveedor.
- Apertura de caja: la dueña cuenta, registra lo que se lleva y elige para quién abre el turno.
- Instalaciones existentes: volver a ejecutar `actualizarKiosco` (hoja Proveedores y columnas nuevas).

## Permisos y correcciones (kiosco)

- Al abrir caja se ve el arqueo (billete por billete) que dejó el turno anterior y se cuenta para validarlo.
- Cajeros: venden, cambian el medio de pago de sus ventas (queda registrado), registran pagos a proveedores y cierran caja. No retiran plata.
- Ajustes → Usuarios de caja: cada cajero tiene sus propios permisos (anular ventas, cambiar precios, cargar stock). Se guardan en la hoja Usuarios (perm_borrar, perm_precios, perm_stock).
- País, módulos (tienda, mayorista, crédito, sabores, turnos) y aviso de pedidos NO los ve la dueña: los configuramos nosotros en la hoja Configuración según el plan.
- La dueña ve todo: ventas por turno, arqueos, correcciones (cambios de medio de pago, anulaciones) y cambios de precio.
- Instalaciones existentes: correr `actualizarKiosco` (columnas arqueo_ini y permisos en Usuarios).
- Pagos y gastos: siempre se elige con qué se pagó. En efectivo se descuenta de la caja; por Mercado Pago u otro medio digital se descuenta del saldo de ese medio (desde el primer turno registrado).
