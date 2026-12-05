import { NextResponse } from 'next/server';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import { getAdminSession } from '@/lib/auth-server';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { query } from '@/lib/db';

export async function POST(req: Request) {
	const session = await getAdminSession();
	if (!session) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		await ensureDatabaseSeeded();
		const body = (await req.json()) as {
			oldPassword?: string;
			password?: string;
			passwordConfirm?: string;
		};

		const oldPassword = body.oldPassword || '';
		const password = body.password || '';
		const passwordConfirm = body.passwordConfirm || '';

		if (!oldPassword || !password) {
			return NextResponse.json({ error: 'Current and new passwords are required.' }, { status: 400 });
		}
		if (password.length < 8) {
			return NextResponse.json({ error: 'New password must be at least 8 characters.' }, { status: 400 });
		}
		if (password !== passwordConfirm) {
			return NextResponse.json({ error: 'New passwords do not match.' }, { status: 400 });
		}

		const acc = await query<{ id: string; password: string }>(
			'SELECT id, password FROM "account" WHERE "userId" = $1 AND "providerId" = \'credential\' LIMIT 1',
			[session.id],
		);
		if (acc.rowCount === 0 || !acc.rows[0].password) {
			return NextResponse.json({ error: 'Account credentials not found.' }, { status: 404 });
		}

		const valid = await verifyPassword({ hash: acc.rows[0].password, password: oldPassword });
		if (!valid) {
			return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
		}

		const nextHash = await hashPassword(password);
		await query('UPDATE "account" SET password = $1, "updatedAt" = NOW() WHERE id = $2', [
			nextHash,
			acc.rows[0].id,
		]);

		return NextResponse.json({ ok: true });
	} catch (err) {
		console.error('Password change error:', err);
		return NextResponse.json({ error: 'Unable to update password.' }, { status: 500 });
	}
}
