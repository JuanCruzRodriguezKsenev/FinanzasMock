import { NextResponse } from 'next/server';

export async function GET() {
  const investments = {
    evolution: [
      { date: "Dic 2023", value: 20000 },
      { date: "Ene 2024", value: 28000 },
      { date: "Feb 2024", value: 35000 },
      { date: "Mar 2024", value: 46000 },
      { date: "Abr 2024", value: 58000 },
      { date: "May 2024", value: 68530 }
    ],
    items: [
      {
        name: "Apple Inc.",
        ticker: "AAPL",
        type: "Acción",
        typeKey: "accion",
        quantity: 25,
        currentValue: 4625.00,
        currentPrice: 185.00,
        averageCost: 4125.00,
        averagePrice: 165.00,
        gain: 500.00,
        performance: 12.12,
        logoBg: "#1a1a1a"
      },
      {
        name: "Vanguard S&P 500 ETF",
        ticker: "VOO",
        type: "ETF",
        typeKey: "etf",
        quantity: 40,
        currentValue: 17132.00,
        currentPrice: 428.30,
        averageCost: 15120.00,
        averagePrice: 378.00,
        gain: 2012.00,
        performance: 13.30,
        logoBg: "#cc0000"
      },
      {
        name: "Bonos del Tesoro USA 10Y",
        ticker: "US10Y",
        type: "Bono",
        typeKey: "bono",
        quantity: 10,
        currentValue: 10280.00,
        currentPrice: 1028.00,
        averageCost: 10000.00,
        averagePrice: 1000.00,
        gain: 280.00,
        performance: 2.80,
        logoBg: "#3b82f6"
      },
      {
        name: "Fondo Indexado Global",
        ticker: "VTIAX",
        type: "Fondo mutuo",
        typeKey: "fondo",
        quantity: 15,
        currentValue: 6856.00,
        currentPrice: 457.07,
        averageCost: 6150.00,
        averagePrice: 410.00,
        gain: 706.00,
        performance: 11.48,
        logoBg: "#10b981"
      },
      {
        name: "Efectivo",
        ticker: "MXN",
        type: "Efectivo",
        typeKey: "efectivo",
        quantity: null,
        currentValue: 3373.00,
        currentPrice: null,
        averageCost: 3373.00,
        averagePrice: null,
        gain: 0.00,
        performance: null,
        logoBg: "#94a3b8"
      }
    ],
    allocation: [
      { name: "Acciones", percentage: 45, value: 30888.50, color: "#3b82f6" },
      { name: "ETF", percentage: 25, value: 17133.00, color: "#10b981" },
      { name: "Bonos", percentage: 15, value: 10279.50, color: "#f59e0b" },
      { name: "Fondos mutuos", percentage: 10, value: 6856.00, color: "#f43f5e" },
      { name: "Efectivo", percentage: 5, value: 3373.00, color: "#34d399" }
    ],
    portfolios: [
      { name: "Portafolio Principal", value: 48250.00, performance: 13.20, sparkData: [10, 11, 11.5, 12, 12.8, 13.2] },
      { name: "Ahorro a Largo Plazo", "value": 12430.00, performance: 11.05, sparkData: [8, 8.5, 9.2, 9.8, 10.5, 11.05] },
      { name: "Fondo de Emergencia", value: 3850.00, performance: 4.31, sparkData: [3.8, 3.9, 4.0, 4.1, 4.25, 4.31] }
    ],
    events: [
      { name: "Pago de dividendos", asset: "Apple Inc. (AAPL)", date: "15 may 2024", amount: 120.00, type: "plus" },
      { name: "Vencimiento de bono", asset: "Bonos del Tesoro USA 10Y", date: "30 jun 2024", amount: 1028.00, type: "neut" }
    ]
  };

  return NextResponse.json(investments);
}
