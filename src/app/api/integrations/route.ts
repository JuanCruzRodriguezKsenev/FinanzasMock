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
        return { integrations: [] };
    }
}

async function writeDb(data: unknown) {
    const filePath = getDbPath();
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function GET() {
    const db = await readDb();
    return NextResponse.json(db.integrations || []);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { id, connected } = body;

        if (!id) {
            return NextResponse.json({ error: 'Integration ID is required' }, { status: 400 });
        }

        const db = await readDb();
        const integrations = db.integrations || [];
        const index = integrations.findIndex((item: { id: string }) => item.id === id);

        if (index === -1) {
            return NextResponse.json({ error: 'Integration not found' }, { status: 404 });
        }

        const prevVal = integrations[index].connected;
        const newVal = typeof connected === 'boolean' ? connected : !prevVal;
        
        integrations[index].connected = newVal;
        
        if (newVal) {
            const today = new Date();
            const time = today.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            integrations[index].lastSync = `Hoy, ${time}`;
        } else {
            integrations[index].lastSync = null;
        }

        db.integrations = integrations;
        await writeDb(db);

        return NextResponse.json(integrations[index]);
    } catch (error) {
        console.error('Error toggling integration', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
