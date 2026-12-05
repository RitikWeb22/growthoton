import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { getAdminSession } from '@/lib/auth-server';
import {
	PUBLIC_CREATE_COLLECTIONS,
	PUBLIC_READ_COLLECTIONS,
	createCollectionRecord,
	extractErrorMessage,
	isValidCollection,
	listCollectionRecords,
	parseRequestBody,
} from '@/lib/collection-router';
import { broadcastCollectionEvent } from '@/lib/realtime-bus';

export async function GET(req: Request, context: { params: Promise<{ collection: string }> }) {
	const { collection } = await context.params;
	if (!isValidCollection(collection)) {
		return NextResponse.json({ error: 'Unknown collection' }, { status: 404 });
	}

	const session = await getAdminSession();
	if (!session && !PUBLIC_READ_COLLECTIONS.has(collection)) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		await ensureDatabaseSeeded();
		const { searchParams } = new URL(req.url);
		const sort = searchParams.get('sort');
		const perPage = Math.min(Number(searchParams.get('perPage') || 100), 500);
		const category = searchParams.get('category') || '';
		const location = searchParams.get('location') || '';
		const q = searchParams.get('q') || '';
		const key = searchParams.get('key') || '';

		const items = await listCollectionRecords(collection, {
			isAdmin: Boolean(session),
			sort,
			perPage,
			category,
			location,
			q,
			key,
		});

		return NextResponse.json({ items });
	} catch (err) {
		console.error('GET collection error:', err);
		return NextResponse.json({ error: 'Database unavailable' }, { status: 500 });
	}
}

export async function POST(req: Request, context: { params: Promise<{ collection: string }> }) {
	const { collection } = await context.params;
	if (!isValidCollection(collection)) {
		return NextResponse.json({ error: 'Unknown collection' }, { status: 404 });
	}

	const session = await getAdminSession();
	if (!session && !PUBLIC_CREATE_COLLECTIONS.has(collection)) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		await ensureDatabaseSeeded();
		const body = await parseRequestBody(req);
		if (body.website && !session && PUBLIC_CREATE_COLLECTIONS.has(collection)) {
			return NextResponse.json({ item: { id: 'ignored' } }, { status: 201 });
		}
		if (!session && PUBLIC_CREATE_COLLECTIONS.has(collection)) {
			body.status = 'New';
		}

		if (collection === 'contractors') {
			if (!body.category) {
				delete body.category;
			}
			const existingPortfolio = Array.isArray(body.__existing_portfolio)
				? (body.__existing_portfolio as string[])
				: [];
			const newPortfolio = Array.isArray(body.__new_portfolio) ? (body.__new_portfolio as string[]) : [];
			if (existingPortfolio.length > 0 || newPortfolio.length > 0) {
				body.portfolio = [...existingPortfolio, ...newPortfolio];
			}
			delete body.__existing_portfolio;
			delete body.__new_portfolio;
			delete body.clear_logo;
			delete body.clear_cover_image;
		}

		const item = await createCollectionRecord(collection, body);
		broadcastCollectionEvent(collection, 'created', item);
		return NextResponse.json({ item }, { status: 201 });
	} catch (err) {
		console.error('POST collection error:', err);
		return NextResponse.json(
			{ error: extractErrorMessage(err, 'Unable to save record. Check required fields.') },
			{ status: 400 },
		);
	}
}
