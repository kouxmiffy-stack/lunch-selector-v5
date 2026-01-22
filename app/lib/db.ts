import { sql } from '@vercel/postgres';
import fs from 'fs/promises';
import path from 'path';

// Helper to check if we are in Cloud mode (Postgres) or Local mode (File)
export const isCloud = () => !!process.env.POSTGRES_URL;

// Type-safe generic handlers could go here, but for now we implement logic per route
