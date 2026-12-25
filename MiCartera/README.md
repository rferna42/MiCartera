# MiCartera — App iOS de Finanzas Personales

App nativa de iOS construida con **SwiftUI**, **SwiftData** y **Swift Charts** (iOS 17+), diseñada para funcionar **100% en local y de forma privada** en tu iPhone, sin servidores externos ni dependencias de terceros.

## Funcionalidades incluidas

- **Resumen (Dashboard)**
  - Balance del mes, ingresos, gastos, tasa de ahorro y balance acumulado total.
  - Selector de mes (`< Mes Año >`) compartido con Movimientos y Presupuestos.
  - Gráfico circular interactivo (`SectorMark`) de **gastos por categoría**.
  - Gráfico de barras (`BarMark`) con la evolución de **ingresos vs. gastos de los últimos 6 meses**.
  - Alertas automáticas de presupuestos cercanos al límite o superados.
  - Vista previa de metas de ahorro, próximos pagos fijos y últimos movimientos.
- **Movimientos**
  - Registro y edición rápida de ingresos y gastos con teclado numérico y selector visual de categorías.
  - Soporte para decimales con coma (`12,50`) o punto (`12.50`).
  - Búsqueda por concepto, categoría o nota, filtros por tipo y categoría, agrupación por día y borrado deslizando.
- **Presupuestos mensuales**
  - Presupuesto global del mes y límites por categoría.
  - Barra de progreso con colores semánticos (verde, ámbar al alcanzar tu umbral de aviso, rojo al superar el límite).
  - Opción para repetir presupuestos cada mes automáticamente.
- **Metas de ahorro**
  - Objetivos con icono, color, fecha límite opcional y cálculo de ahorro mensual sugerido.
  - Detalle con anillo de progreso, botones de **Aportar** y **Retirar**, e historial de aportaciones.
- **Fijos y suscripciones**
  - Control de gastos recurrentes, suscripciones e ingresos periódicos (semanal, quincenal, mensual, trimestral y anual).
  - Cálculo del **coste fijo mensual y anual equivalente**.
  - Registro automático opcional al vencer o registro manual deslizando la fila.
- **Ajustes y privacidad**
  - Almacenamiento 100% local con **SwiftData**.
  - Bloqueo opcional con **Face ID / Touch ID / código** (`LocalAuthentication`).
  - Selector de moneda (EUR, USD, GBP, MXN, ARS, COP, CLP, CHF).
  - Gestión de categorías personalizadas (añadir/eliminar, iconos y colores).
  - Botones para **cargar datos de ejemplo** o **borrar todos los datos**.

## Cómo abrir y ejecutar en tu Mac

> **Nota:** Esta app usa SwiftUI y SwiftData nativos, por lo que para compilarla y ejecutarla necesitas un Mac con **Xcode 15 o superior** (iOS 17+).

### Opción 1: Abrir directamente el proyecto Xcode
1. Copia la carpeta `MiCartera/` a tu Mac.
2. Haz doble clic en `MiCartera.xcodeproj`.
3. En la barra superior, selecciona tu **Equipo (Team)** en *Signing & Capabilities* si quieres instalarla en tu iPhone físico, o elige cualquier simulador (por ejemplo, **iPhone 16** con iOS 17+).
4. Pulsa **⌘R** (Run) para compilar y ejecutar.

### Opción 2: Regenerar con XcodeGen (opcional)
Si instalas [XcodeGen](https://github.com/yonaskolb/XcodeGen) (`brew install xcodegen`), puedes regenerar el proyecto en cualquier momento con:
```bash
xcodegen generate
open MiCartera.xcodeproj
```

## Estructura del proyecto

```
MiCartera/
├── MiCartera.xcodeproj/
├── project.yml
└── MiCartera/
    ├── App/
    │   ├── MiCarteraApp.swift
    │   └── ContentView.swift
    ├── Models/
    │   ├── FinanceEnums.swift
    │   ├── Category.swift
    │   ├── Transaction.swift
    │   ├── Budget.swift
    │   ├── SavingsGoal.swift
    │   └── RecurringTransaction.swift
    ├── Services/
    │   ├── CurrencyFormatter.swift
    │   ├── RecurringService.swift
    │   ├── SampleDataService.swift
    │   └── AppLockManager.swift
    ├── Utilities/
    │   ├── Color+Hex.swift
    │   └── Date+Extensions.swift
    ├── Components/
    │   ├── CategoryBadge.swift
    │   ├── ProgressBarView.swift
    │   ├── MonthSelectorView.swift
    │   ├── EmptyStateView.swift
    │   └── TransactionRowView.swift
    ├── Views/
    │   ├── Dashboard/
    │   ├── Transactions/
    │   ├── Budgets/
    │   ├── Goals/
    │   ├── Recurring/
    │   └── Settings/
    └── Assets.xcassets/
```

## Primeros pasos al abrir la app
- En la primera ejecución se crean automáticamente las **14 categorías base en español** (10 de gastos y 4 de ingresos).
- En la pantalla **Resumen**, pulsa **Cargar ejemplos** si quieres ver inmediatamente gráficos, presupuestos, metas y suscripciones de prueba (puedes borrarlos cuando quieras desde **Ajustes → Borrar todos los datos**).
