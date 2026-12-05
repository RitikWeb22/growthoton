import { NextResponse } from 'next/server';
import { getAdminSession, getSession } from '@/lib/auth-server';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { query } from '@/lib/db';

export async function GET() {
	const session = await getSession();
	if (!session) {
		return NextResponse.json({ user: null });
	}
	return NextResponse.json({ user: session });
}

export async function PATCH(req: Request) {
	const session = await getAdminSession();
	if (!session) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		await ensureDatabaseSeeded();
		const body = (await req.json()) as { name?: string; email?: string };
		const name = (body.name || '').trim();
		const email = (body.email || '').trim().toLowerCase();

		if (name.length < 2) {
			return NextResponse.json({ error: 'Display name must be at least 2 characters.' }, { status: 400 });
		}
		if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
		}

		const conflict = await query<{ id: string }>(
			'SELECT id FROM "user" WHERE lower(email) = $1 AND id <> $2 LIMIT 1',
			[email, session.id],
		);
		if ((conflict.rowCount || 0) > 0) {
			return NextResponse.json({ error: 'Another account already uses this email address.' }, { status: 409 });
		}

		const updated = await query<{ id: string; email: string; name: string; role: string }>(
			'UPDATE "user" SET name = $1, email = $2, "updatedAt" = NOW() WHERE id = $3 RETURNING id, email, name, role',
			[name, email, session.id],
		);
		if (updated.rowCount === 0) {
			return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
		}

		return NextResponse.json({ user: updated.rows[0] });
	} catch (err) {
		console.error('Profile update error:', err);
		return NextResponse.json({ error: 'Unable to update profile.' }, { status: 500 });
	}
}
