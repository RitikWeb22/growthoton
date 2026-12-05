import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth-server';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { query } from '@/lib/db';

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
	const session = await getAdminSession();
	if (!session) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const { id } = await context.params;
	if (id === session.id) {
		return NextResponse.json({ error: 'You cannot delete your own active admin account.' }, { status: 400 });
	}

	try {
		await ensureDatabaseSeeded();
		const countRes = await query<{ count: string }>("SELECT COUNT(*)::text AS count FROM \"user\" WHERE role = 'admin'");
		if (Number(countRes.rows[0]?.count || 0) <= 1) {
			return NextResponse.json({ error: 'At least one admin account must remain.' }, { status: 400 });
		}

		const del = await query('DELETE FROM "user" WHERE id = $1 RETURNING id', [id]);
		if (del.rowCount === 0) {
			return NextResponse.json({ error: 'Admin account not found.' }, { status: 404 });
		}

		return NextResponse.json({ ok: true });
	} catch (err) {
		console.error('DELETE auth user error:', err);
		return NextResponse.json({ error: 'Unable to delete admin account.' }, { status: 500 });
	}
}
