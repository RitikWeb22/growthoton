import { toNextJsHandler } from 'better-auth/next-js';
import { auth } from '@/lib/auth';
import { ensureDatabaseSeeded } from '@/lib/seed';

const handler = toNextJsHandler(auth);

export async function GET(req: Request) {
	await ensureDatabaseSeeded();
	return handler.GET(req);
}

export async function POST(req: Request) {
	await ensureDatabaseSeeded();
	return handler.POST(req);
}
