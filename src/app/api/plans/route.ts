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
        return { plans: {}, faqs: {} };
    }
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const lang = searchParams.get('lang') || 'es';
    
    const db = await readDb();
    
    const plans = db.plans?.[lang] || db.plans?.['es'] || [];
    const faqs = db.faqs?.[lang] || db.faqs?.['es'] || [];
    
    return NextResponse.json({ plans, faqs });
}
