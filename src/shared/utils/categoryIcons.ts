/**
 * Mapeo de categoría de presupuesto a ícono emoji y colores.
 * Fuente única de verdad — consumida por BudgetSummary (dashboard) y presupuestos page.
 */

export interface CategoryIconInfo {
    icon: string;
    bg: string;
    color: string;
}

export const getCategoryIconInfo = (label: string): CategoryIconInfo => {
    const l = label.toLowerCase();

    if (l.includes('vivienda') || l.includes('casa') || l.includes('hogar')) {
        return { icon: '🏠', bg: 'rgba(10, 82, 245, 0.15)', color: '#0a52f5' };
    }
    if (l.includes('aliment') || l.includes('super') || l.includes('comida') || l.includes('restaurante')) {
        return { icon: '🍽️', bg: 'rgba(16, 185, 129, 0.15)', color: '#10b981' };
    }
    if (l.includes('transporte') || l.includes('uber') || l.includes('gasolin') || l.includes('auto') || l.includes('coche') || l.includes('viaje')) {
        return { icon: '🚗', bg: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' };
    }
    if (l.includes('entretenimiento') || l.includes('netflix') || l.includes('cine') || l.includes('spotify') || l.includes('ocio') || l.includes('diversion')) {
        return { icon: '🎬', bg: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6' };
    }
    if (l.includes('educa') || l.includes('coleg') || l.includes('curso') || l.includes('universidad')) {
        return { icon: '🎓', bg: 'rgba(245, 158, 11, 0.15)', color: '#d97706' };
    }
    if (l.includes('compra') || l.includes('amazon') || l.includes('ropa') || l.includes('regalo')) {
        return { icon: '🛍️', bg: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e' };
    }
    if (l.includes('ahorro') || l.includes('inversion')) {
        return { icon: '🏦', bg: 'rgba(16, 185, 129, 0.15)', color: '#10b981' };
    }

    return { icon: '📦', bg: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8' };
};
