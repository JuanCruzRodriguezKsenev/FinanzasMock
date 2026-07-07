import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const getDbPath = () => path.join(process.cwd(), 'src/shared/db/db.json');

async function readDb() {
    try {
        const filePath = getDbPath();
        const data = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading db.json', error);
        return { billing: { metrics: { invoiced: 0, collected: 0, pending: 0, count: 0 }, invoices: [] } };
    }
}

async function writeDb(data: unknown) {
    const filePath = getDbPath();
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function GET() {
    const db = await readDb();
    return NextResponse.json(db.billing || { metrics: { invoiced: 0, collected: 0, pending: 0, count: 0 }, invoices: [] });
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { client, due, amount, status = 'Enviada' } = body;

        if (!client || !amount) {
            return NextResponse.json({ error: 'Client and amount are required' }, { status: 400 });
        }

        const db = await readDb();
        const invoices = db.billing.invoices || [];

        // Generate next invoice ID
        const nextIdNum = invoices.reduce((max: number, inv: { id: string }) => {
            const num = parseInt(inv.id.replace('F-', ''), 10);
            return isNaN(num) ? max : Math.max(max, num);
        }, 20) + 1;
        const newId = `F-${String(nextIdNum).padStart(4, '0')}`;

        const parsedAmount = parseFloat(amount);
        const today = new Date();
        const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
        const formattedDate = `${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;

        const newInvoice = {
            id: newId,
            client,
            date: formattedDate,
            due: due || formattedDate,
            status,
            amount: parsedAmount
        };

        invoices.unshift(newInvoice);

        // Update metrics
        const metrics = db.billing.metrics || { invoiced: 0, collected: 0, pending: 0, count: 0 };
        metrics.count = invoices.length;
        metrics.invoiced += parsedAmount;
        if (status === 'Pagada') {
            metrics.collected += parsedAmount;
        } else if (status === 'Vencida' || status === 'Enviada') {
            metrics.pending += parsedAmount;
        }

        db.billing = {
            metrics,
            invoices
        };

        await writeDb(db);

        return NextResponse.json(newInvoice, { status: 201 });
    } catch (error) {
        console.error('Error creating invoice', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
