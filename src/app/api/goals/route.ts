import { NextResponse } from 'next/server';
import { getDb, saveDb, Goal } from '@/shared/db/db';

export async function GET() {
    try {
        const db = getDb();
        return NextResponse.json(db.goals);
    } catch (error) {
        console.error("GET goals error:", error);
        return NextResponse.json({ error: "Failed to fetch goals" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, current, total, color, tag, date } = body;
        
        if (!name || current === undefined || total === undefined) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }
        
        const db = getDb();
        const newGoal: Goal = {
            id: 'g' + (db.goals.length + 1) + '_' + Math.random().toString(36).substr(2, 4),
            name,
            current: Number(current),
            total: Number(total),
            color: color || '#10b981',
            tag: tag || 'Meta',
            date: date || 'Dic 2024'
        };
        
        db.goals.push(newGoal);
        saveDb(db);
        
        return NextResponse.json(newGoal, { status: 201 });
    } catch (error) {
        console.error("POST goal error:", error);
        return NextResponse.json({ error: "Failed to create goal" }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const body = await request.json();
        const { id, current } = body;
        
        if (!id || current === undefined) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }
        
        const db = getDb();
        const goalIndex = db.goals.findIndex(g => g.id === id);
        
        if (goalIndex === -1) {
            return NextResponse.json({ error: "Goal not found" }, { status: 404 });
        }
        
        db.goals[goalIndex].current = Number(current);
        saveDb(db);
        
        return NextResponse.json(db.goals[goalIndex]);
    } catch (error) {
        console.error("PATCH goal error:", error);
        return NextResponse.json({ error: "Failed to update goal" }, { status: 500 });
    }
}

