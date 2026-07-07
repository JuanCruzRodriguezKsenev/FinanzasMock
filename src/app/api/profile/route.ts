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
        return { profile: {} };
    }
}

async function writeDb(data: unknown) {
    const filePath = getDbPath();
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function GET() {
    const db = await readDb();
    return NextResponse.json(db.profile || {});
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const db = await readDb();

        db.profile = {
            ...(db.profile || {}),
            ...body
        };

        await writeDb(db);
        return NextResponse.json(db.profile);
    } catch (error) {
        console.error('Error saving profile', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
