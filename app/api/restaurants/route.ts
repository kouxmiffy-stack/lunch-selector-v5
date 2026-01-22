import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { Restaurant } from '@/app/types';
import { sql } from '@vercel/postgres';

const dataFilePath = path.join(process.cwd(), 'data', 'restaurants.json');
const isCloud = !!process.env.POSTGRES_URL;

async function getData(): Promise<Restaurant[]> {
    if (isCloud) {
        try {
            const { rows } = await sql`SELECT * FROM restaurants`;
            return rows.map((r: any) => ({
                id: r.id,
                name: r.name,
                address: r.address,
                maxPeople: r.max_people,
                openDays: r.open_days, // Assuming JSONB/JSON column
                note: r.note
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

async function saveData(data: Restaurant[]) {
    if (isCloud) {
        // Transactional replace for MVP simplicity
        await sql`DELETE FROM restaurants`;
        for (const r of data) {
            await sql`INSERT INTO restaurants (id, name, address, max_people, open_days, note) 
                 VALUES (${r.id}, ${r.name}, ${r.address}, ${r.maxPeople}, ${JSON.stringify(r.openDays)}, ${r.note})`;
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
        await saveData(body as Restaurant[]);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error saving restaurants:", error);
        return NextResponse.json({ success: false, error: 'Failed to save restaurants' }, { status: 500 });
    }
}
