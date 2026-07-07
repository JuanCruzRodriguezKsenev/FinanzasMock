import { NextResponse } from 'next/server';
import { getDb, addTransaction } from '@/shared/db/db';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const limitStr = searchParams.get('limit');
        const db = getDb();
        
        let txns = [...db.transactions];
        
        if (limitStr) {
            const limit = parseInt(limitStr, 10);
            if (!isNaN(limit)) {
                txns = txns.slice(0, limit);
            }
        }
        
        return NextResponse.json(txns);
    } catch (error) {
        console.error("GET transactions error:", error);
        return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        
        // Validar campos requeridos
        const { description, subDescription, account, accountSub, category, categoryIcon, categoryIconBg, categoryIconColor, type, typeLabel, amount, paymentMethod, paymentMethodSub, logoBg } = body;
        
        if (!description || !account || !category || !type || amount === undefined) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }
        
        const newTxn = addTransaction({
            description,
            subDescription: subDescription || '',
            account,
            accountSub: accountSub || '•••• 0000',
            category,
            categoryIcon: categoryIcon || '💸',
            categoryIconBg: categoryIconBg || '#e2e8f0',
            categoryIconColor: categoryIconColor || '#475569',
            type,
            typeLabel: typeLabel || (type === 'income' ? 'Ingreso' : type === 'expense' ? 'Gasto' : 'Transferencia'),
            amount: Number(amount),
            paymentMethod: paymentMethod || 'Efectivo',
            paymentMethodSub: paymentMethodSub || '',
            logoBg: logoBg || '#e2e8f0'
        });
        
        return NextResponse.json(newTxn, { status: 201 });
    } catch (error) {
        console.error("POST transaction error:", error);
        return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 });
    }
}
