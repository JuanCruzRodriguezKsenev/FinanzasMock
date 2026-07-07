import { NextResponse } from 'next/server';
import { getDb } from '@/shared/db/db';

export async function GET() {
  try {
    const db = getDb();
    const dbMetrics = db.metrics || {
      saldoTotal: 0,
      ingresos: 0,
      gastos: 0,
      ahorro: 0,
      saldoTrend: [100, 100],
      ingresosTrend: [100, 100],
      gastosTrend: [100, 100],
      ahorroTrend: [100, 100]
    };

    const metrics = {
      ...dbMetrics,
      reports: {
        ingresosTotales: { value: 24650.00, trend: 18.6 },
        gastosTotales: { value: 16380.00, trend: 9.4 },
        ahorroNeto: { value: 8270.00, trend: 32.1 },
        tasaAhorro: { value: 33.5, trend: 7.2 },
        flujoEfectivo: { value: 7890.00, trend: 14.8 }
      },
      investments: {
        valorTotal: { value: 68530.00, trend: 12.45 },
        gananciaPerdida: { value: 7560.00, trend: 12.45 },
        rendimientoAnual: { value: 14.72, trendAmount: 8782.40 },
        ingresosDividendos: { value: 1280.00, period: "Este año" },
        asignacionActivos: { value: 6, subtext: "Clases de activos" }
      }
    };

    return NextResponse.json(metrics);
  } catch (error) {
    console.error("GET metrics error:", error);
    return NextResponse.json({ error: "Failed to fetch metrics" }, { status: 500 });
  }
}
