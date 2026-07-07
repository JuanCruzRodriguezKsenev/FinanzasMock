import { NextResponse } from 'next/server';
import { getDb, saveDb, DashboardWidget } from '@/shared/db/db';

export async function GET() {
    try {
        const db = getDb();
        // If widgets doesn't exist yet, return empty list or fallback
        return NextResponse.json(db.widgets || []);
    } catch (error) {
        console.error("GET widgets error:", error);
        return NextResponse.json({ error: "Failed to fetch widgets" }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        
        if (!Array.isArray(body)) {
            return NextResponse.json({ error: "Invalid data format. Expected an array." }, { status: 400 });
        }
        
        const db = getDb();
        db.widgets = body as DashboardWidget[];
        saveDb(db);
        
        return NextResponse.json(db.widgets);
    } catch (error) {
        console.error("PUT widgets error:", error);
        return NextResponse.json({ error: "Failed to save widgets" }, { status: 500 });
    }
}
