import { NextResponse } from 'next/server';
import { getDb, addAccount } from '@/shared/db/db';

export async function GET() {
    try {
        const db = getDb();
        return NextResponse.json(db.accounts);
    } catch (error) {
        console.error("GET accounts error:", error);
        return NextResponse.json({ error: "Failed to fetch accounts" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, number, type, typeVariant, institution, balance, currency, bankLogoBg, bankLogoContent } = body;
        
        if (!name || !institution || balance === undefined) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }
        
        const newAcc = addAccount({
            name,
            number: number || '•••• 0000',
            type: type || 'Cuenta bancaria',
            typeVariant: typeVariant || 'primary',
            institution,
            balance: Number(balance),
            currency: currency || 'MXN',
            bankLogoBg: bankLogoBg || '#e2e8f0',
            bankLogoContent: bankLogoContent || name.substring(0, 4).toUpperCase()
        });
        
        return NextResponse.json(newAcc, { status: 201 });
    } catch (error) {
        console.error("POST account error:", error);
        return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
    }
}
