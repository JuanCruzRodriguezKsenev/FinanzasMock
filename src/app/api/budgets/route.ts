import { NextResponse } from 'next/server';
import { getDb, saveDb, Budget } from '@/shared/db/db';

export async function GET() {
    try {
        const db = getDb();
        return NextResponse.json(db.budgets);
    } catch (error) {
        console.error("GET budgets error:", error);
        return NextResponse.json({ error: "Failed to fetch budgets" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { label, limit, used, color } = body;
        
        if (!label || limit === undefined) {
            return NextResponse.json({ error: "Missing required fields: label and limit are required" }, { status: 400 });
        }
        
        const db = getDb();
        const newBudget: Budget = {
            id: 'b' + (db.budgets.length + 1) + '_' + Math.random().toString(36).substr(2, 4),
            label,
            used: used !== undefined ? Number(used) : 0,
            limit: Number(limit),
            color: color || '#3b82f6'
        };
        
        db.budgets.push(newBudget);
        saveDb(db);
        
        return NextResponse.json(newBudget, { status: 201 });
    } catch (error) {
        console.error("POST budget error:", error);
        return NextResponse.json({ error: "Failed to create budget" }, { status: 500 });
    }
}

