import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { getAdminSession } from '@/lib/auth-server';
import {
	deleteCollectionRecord,
	extractErrorMessage,
	isValidCollection,
	parseRequestBody,
	updateCollectionRecord,
} from '@/lib/collection-router';
import { query } from '@/lib/db';
import { broadcastCollectionEvent } from '@/lib/realtime-bus';

export async function PATCH(req: Request, context: { params: Promise<{ collection: string; id: string }> }) {
	const session = await getAdminSession();
	if (!session) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const { collection, id } = await context.params;
	if (!isValidCollection(collection)) {
		return NextResponse.json({ error: 'Unknown collection' }, { status: 404 });
	}

	try {
		await ensureDatabaseSeeded();
		const body = await parseRequestBody(req);

		if (collection === 'contractors') {
			if (body.category === '') {
				body.category = null;
			}
			if (body.clear_logo === true && !body.logo) {
				body.logo = '';
			}
			if (body.clear_cover_image === true && !body.cover_image) {
				body.cover_image = '';
			}

			const hasExplicitPortfolio = Array.isArray(body.__existing_portfolio);
			const newPortfolio = Array.isArray(body.__new_portfolio) ? (body.__new_portfolio as string[]) : [];

			if (hasExplicitPortfolio) {
				body.portfolio = [...(body.__existing_portfolio as string[]), ...newPortfolio];
			} else if (newPortfolio.length > 0) {
				const existing = await query<{ portfolio?: string[] }>('SELECT portfolio FROM contractors WHERE id = $1', [
					id,
				]);
				const prev = Array.isArray(existing.rows[0]?.portfolio) ? existing.rows[0].portfolio : [];
				body.portfolio = [...prev, ...newPortfolio];
			}

			delete body.__existing_portfolio;
			delete body.__new_portfolio;
			delete body.clear_logo;
			delete body.clear_cover_image;
		}

		const item = await updateCollectionRecord(collection, id, body);
		if (!item) {
			return NextResponse.json({ error: 'Record not found' }, { status: 404 });
		}
		broadcastCollectionEvent(collection, 'updated', item);
		return NextResponse.json({ item });
	} catch (err) {
		console.error('PATCH collection error:', err);
		return NextResponse.json(
			{ error: extractErrorMessage(err, 'Unable to update record.') },
			{ status: 400 },
		);
	}
}

export async function DELETE(_req: Request, context: { params: Promise<{ collection: string; id: string }> }) {
	const session = await getAdminSession();
	if (!session) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const { collection, id } = await context.params;
	if (!isValidCollection(collection)) {
		return NextResponse.json({ error: 'Unknown collection' }, { status: 404 });
	}

	try {
		await ensureDatabaseSeeded();
		const deleted = await deleteCollectionRecord(collection, id);
		if (!deleted) {
			return NextResponse.json({ error: 'Record not found' }, { status: 404 });
		}
		broadcastCollectionEvent(collection, 'deleted', { id });
		return NextResponse.json({ ok: true });
	} catch {
		return NextResponse.json({ error: 'Unable to delete record.' }, { status: 400 });
	}
}
