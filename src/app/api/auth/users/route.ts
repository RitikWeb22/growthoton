import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { hashPassword } from 'better-auth/crypto';
import { getAdminSession } from '@/lib/auth-server';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { query } from '@/lib/db';

export async function GET() {
	const session = await getAdminSession();
	if (!session) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		await ensureDatabaseSeeded();
		const res = await query<{
			id: string;
			name: string;
			email: string;
			role: string;
			createdAt: string;
		}>('SELECT id, name, email, role, "createdAt" FROM "user" ORDER BY "createdAt" ASC');

		return NextResponse.json({ items: res.rows });
	} catch (err) {
		console.error('GET auth users error:', err);
		return NextResponse.json({ error: 'Unable to load admin accounts.' }, { status: 500 });
	}
}

export async function POST(req: Request) {
	const session = await getAdminSession();
	if (!session) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		await ensureDatabaseSeeded();
		const body = (await req.json()) as { name?: string; email?: string; password?: string };
		const name = (body.name || '').trim();
		const email = (body.email || '').trim().toLowerCase();
		const password = body.password || '';

		if (name.length < 2) {
			return NextResponse.json({ error: 'Full name must be at least 2 characters.' }, { status: 400 });
		}
		if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
		}
		if (password.length < 8) {
			return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
		}

		const exists = await query<{ id: string }>('SELECT id FROM "user" WHERE lower(email) = $1 LIMIT 1', [email]);
		if ((exists.rowCount || 0) > 0) {
			return NextResponse.json({ error: 'An admin account with this email already exists.' }, { status: 409 });
		}

		const userId = crypto.randomUUID();
		const accountId = crypto.randomUUID();
		const hashed = await hashPassword(password);

		const created = await query<{
			id: string;
			name: string;
			email: string;
			role: string;
			createdAt: string;
		}>(
			`INSERT INTO "user" ("id", "name", "email", "emailVerified", "role", "createdAt", "updatedAt")
			 VALUES ($1, $2, $3, TRUE, 'admin', NOW(), NOW())
			 RETURNING id, name, email, role, "createdAt"`,
			[userId, name, email],
		);

		await query(
			`INSERT INTO "account" ("id", "accountId", "providerId", "userId", "password", "createdAt", "updatedAt")
			 VALUES ($1, $2, 'credential', $3, $4, NOW(), NOW())`,
			[accountId, userId, userId, hashed],
		);

		return NextResponse.json({ item: created.rows[0] }, { status: 201 });
	} catch (err) {
		console.error('POST auth user error:', err);
		return NextResponse.json({ error: 'Unable to create admin account.' }, { status: 500 });
	}
}
