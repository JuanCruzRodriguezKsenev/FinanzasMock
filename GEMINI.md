# FinanzIA - Dashboard Mockup

Este proyecto es una maqueta (mockup) de alta fidelidad para la plataforma de gestión financiera personal **FinanzIA**. Está diseñado para ofrecer una experiencia de usuario moderna, limpia y profesional, funcionando como un prototipo frontend estático.

## 🚀 Información del Proyecto

- **Tipo:** Proyecto Web Estático (Frontend)
- **Tecnologías:** HTML5, CSS3 Moderno (Custom Properties, Flexbox, Grid), JavaScript Vanilla.
- **Arquitectura:** Diseño basado en componentes nativos (**Web Components**) y una shell de aplicación centralizada para navegación consistente.

## 📂 Estructura de Archivos

### Vistas Principales (HTML)
- `dashboard.html`: Resumen general de finanzas, flujo de efectivo y transacciones recientes.
- `cuentas.html`: Detalle de balances bancarios y gestión de cuentas.
- `transacciones.html`: Listado histórico de movimientos con filtros avanzados.
- `presupuestos.html`: Planificación mensual y control de gastos por categoría.
- `metas.html`: Visualización y seguimiento de objetivos de ahorro (Layout: Lista a la izq, Detalle a la derecha).
- `inversiones.html`: Gestión de portafolios y rendimiento de activos.
- `facturacion.html`: Historial de facturas y documentos legales.
- `reportes.html`: Análisis visual y exportación de datos financieros.

### Core y Estilos
- `sidebar.js`: Componente Web `<finanz-sidebar>` que centraliza la navegación global.
- `globals.css`: **Tokens del Sistema**. Contiene variables de color, tipografía (Inter), espaciado y resets globales.
- `styles.css`: Componentes compartidos y utilidades generales.
- `[seccion].css`: Estilos específicos para cada vista, manteniendo el aislamiento de estilos.

## 🛠️ Desarrollo y Ejecución

Al ser un proyecto estático, no requiere servidor de backend ni paso de compilación.

- **Ejecución:** Abre cualquier archivo `.html` en un navegador moderno.
- **Servidor Local:** Se recomienda usar `Live Server` o un servidor estático simple para asegurar la correcta resolución de rutas de componentes.

## 📏 Convenciones de Desarrollo (Mandatos)

1.  **PROHIBIDO TAILWIND:** Está estrictamente prohibido el uso de Tailwind CSS o frameworks de utilidades. Todo el estilo debe ser CSS puro y modular.
2.  **Sistema de Diseño:** Utiliza exclusivamente las variables definidas en `globals.css` (`--color-primary`, `--fs-base`, `--radius-md`, etc.).
3.  **No Modificar Sidebar:** El archivo `sidebar.js` es un componente central. **No se debe modificar** su estructura ni iconos sin una orden explícita y justificada.
4.  **Diseño Responsivo:** Prioriza el uso de la función `clamp()` y unidades relativas para asegurar que la interfaz escale elegantemente sin excesivos media queries.
5.  **Componentización:** Los nuevos elementos comunes deben seguir el patrón de Web Components definido en el proyecto.

## 🎨 Guía de Estilo

- **Tipografía:** Inter (vía Google Fonts).
- **Colores de Marca:**
    - Primario (Azul FinanzIA): `#0a52f5`
    - Éxito (Verde): `#10b981`
    - Peligro (Rojo): `#f43f5e`
    - Advertencia (Naranja): `#f59e0b`

---

*Este archivo sirve como guía de contexto para el agente Gemini CLI y futuros colaboradores.*
