import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { HistoryRecord } from '@/app/types';
import { sql } from '@vercel/postgres';

const dataFilePath = path.join(process.cwd(), 'data', 'history.json');
const isCloud = !!process.env.POSTGRES_URL;

async function getData(): Promise<HistoryRecord[]> {
    if (isCloud) {
        try {
            const { rows } = await sql`SELECT * FROM history`;
            return rows.map((r: any) => ({
                id: r.id,
                date: r.date,
                restaurantId: r.restaurant_id,
                restaurantName: r.restaurant_name
            }));
        } catch (e) {
            console.error("DB Error", e);
            return [];
        }
    } else {
        try {
            const fileContent = await fs.readFile(dataFilePath, 'utf-8');
            return JSON.parse(fileContent);
        } catch (error) {
            return [];
        }
    }
}

async function saveData(data: HistoryRecord[]) {
    if (isCloud) {
        await sql`DELETE FROM history`;
        for (const r of data) {
            await sql`INSERT INTO history (id, date, restaurant_id, restaurant_name) 
                 VALUES (${r.id}, ${r.date}, ${r.restaurantId}, ${r.restaurantName})`;
        }
    } else {
        await fs.writeFile(dataFilePath, JSON.stringify(data, null, 2), 'utf-8');
    }
}

export async function GET() {
    const data = await getData();
    return NextResponse.json(data);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        await saveData(body as HistoryRecord[]);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error saving history:", error);
        return NextResponse.json({ success: false, error: 'Failed to save history' }, { status: 500 });
    }
}
