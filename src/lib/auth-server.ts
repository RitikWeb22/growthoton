import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { ensureDatabaseSeeded } from '@/lib/seed';

export interface SessionPayload {
	id: string;
	email: string;
	name: string;
	role: string;
}

export async function getSession(): Promise<SessionPayload | null> {
	try {
		await ensureDatabaseSeeded();
		const session = await auth.api.getSession({
			headers: await headers(),
		});
		if (!session?.user) return null;
		const user = session.user as { id: string; email: string; name?: string; role?: string };
		return {
			id: user.id,
			email: user.email,
			name: user.name || user.email.split('@')[0],
			role: user.role || 'admin',
		};
	} catch {
		return null;
	}
}

export async function getAdminSession(): Promise<SessionPayload | null> {
	const session = await getSession();
	if (!session || session.role !== 'admin') return null;
	return session;
}
