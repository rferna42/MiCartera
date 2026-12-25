# MiCartera PWA — Finanzas Personales

Versión **Progressive Web App (PWA)** de **MiCartera**, 100% local, instalable en **iPhone (Safari)**, **Android (Chrome)** y **PC/Mac (Chrome, Edge)**, y funcional **sin conexión**.

## Cómo ejecutarla en tu ordenador

Necesitas servir la carpeta con un servidor HTTP local (cualquiera vale; por ejemplo Python, que viene preinstalado en Mac/Linux y disponible en Windows):

```bash
cd MiCarteraPWA
python3 -m http.server 8080
```

Luego abre en tu navegador:
`http://localhost:8080`

## Cómo instalarla en tu iPhone (sin Xcode)

1. Publica la carpeta `MiCarteraPWA/` en cualquier hosting estático con HTTPS (por ejemplo **GitHub Pages**, **Netlify**, **Vercel** o **Cloudflare Pages**), o ábrela en la misma red Wi-Fi.
2. Abre la URL en **Safari** en tu iPhone.
3. Pulsa el botón **Compartir** (cuadrado con flecha hacia arriba).
4. Selecciona **Añadir a pantalla de inicio**.
5. Se abrirá a pantalla completa con su icono propio, como una app nativa, y funcionará incluso sin internet.

## Funcionalidades incluidas

- **Resumen** con balance del mes, tasa de ahorro, balance acumulado, alertas de presupuesto, gráfico circular interactivo y barras de 6 meses.
- **Movimientos** con alta/edición, búsqueda, filtros por tipo y categoría, y agrupación diaria.
- **Presupuestos mensuales** con umbrales de aviso y barras de estado.
- **Metas de ahorro** con anillo de progreso, aportaciones/retiradas e historial.
- **Fijos y suscripciones** con cálculo mensual/anual y registro rápido.
- **Ajustes**: cambio de moneda, tema claro/oscuro/automático, **exportación a CSV** y restauración/borrado de datos locales.
