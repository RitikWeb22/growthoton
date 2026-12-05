import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ensureDatabaseSeeded } from '@/lib/seed';

export async function GET() {
	try {
		await ensureDatabaseSeeded();
		await query('SELECT 1');
		return NextResponse.json({
			ok: true,
			database: 'postgresql',
			auth: 'better-auth',
			storage: process.env.S3_BUCKET ? 's3' : 'local',
			timestamp: Date.now(),
		});
	} catch (err) {
		return NextResponse.json(
			{
				ok: false,
				database: 'postgresql',
				error: err instanceof Error ? err.message : 'PostgreSQL connection failed',
			},
			{ status: 503 },
		);
	}
}
