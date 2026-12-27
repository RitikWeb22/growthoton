import crypto from 'node:crypto';
import { query } from '@/lib/db';
import { uploadFileToStorage } from '@/lib/s3';

export const PUBLIC_READ_COLLECTIONS = new Set(['categories', 'contractors', 'content']);
export const PUBLIC_CREATE_COLLECTIONS = new Set(['leads', 'marketing_leads', 'registrations']);

export type CollectionName =
	| 'categories'
	| 'contractors'
	| 'leads'
	| 'marketing_leads'
	| 'registrations'
	| 'content';

const VALID_COLLECTIONS = new Set<string>([
	'categories',
	'contractors',
	'leads',
	'marketing_leads',
	'registrations',
	'content',
]);

const COLLECTION_COLUMNS: Record<CollectionName, Set<string>> = {
	categories: new Set(['name', 'description', 'icon', 'visible', 'sort_order']),
	contractors: new Set([
		'name',
		'slug',
		'category_id',
		'location',
		'description',
		'phone',
		'whatsapp',
		'email',
		'website',
		'services_offered',
		'service_locations',
		'service_pincodes',
		'accepts_leads',
		'logo',
		'cover_image',
		'portfolio',
		'verified',
		'featured',
		'published',
	]),
	leads: new Set([
		'lead_code',
		'name',
		'email',
		'phone',
		'pincode',
		'city',
		'locality',
		'location',
		'category',
		'message',
		'answers',
		'photos',
		'submission_key',
		'contractor',
		'status',
		'notes',
	]),
	marketing_leads: new Set([
		'name',
		'email',
		'phone',
		'business',
		'location',
		'service',
		'budget',
		'message',
		'status',
		'follow_up_date',
		'notes',
	]),
	registrations: new Set(['name', 'email', 'phone', 'location', 'category', 'message', 'status']),
	content: new Set([
		'key',
		'title',
		'body',
		'subtitle',
		'phone',
		'whatsapp',
		'email',
		'address',
		'instagram',
		'twitter',
		'linkedin',
		'facebook',
	]),
};

export function isValidCollection(name: string): name is CollectionName {
	return VALID_COLLECTIONS.has(name);
}

export async function saveUploadedFile(file: File): Promise<string> {
	return uploadFileToStorage(file);
}

export async function parseRequestBody(req: Request): Promise<Record<string, unknown>> {
	const contentType = req.headers.get('content-type') || '';
	if (contentType.includes('multipart/form-data')) {
		const fd = await req.formData();
		const out: Record<string, unknown> = {};
		const portfolioFiles: string[] = [];
		const photoFiles: string[] = [];

		for (const [key, value] of fd.entries()) {
			if (value instanceof File) {
				if (!value.size) continue;
				const url = await saveUploadedFile(value);
				if (key === 'portfolio') {
					portfolioFiles.push(url);
				} else if (key === 'photos') {
					photoFiles.push(url);
				} else {
					out[key] = url;
				}
			} else if (key === 'existing_portfolio') {
				try {
					const parsed = JSON.parse(value);
					if (Array.isArray(parsed)) {
						out.__existing_portfolio = parsed.filter((v): v is string => typeof v === 'string');
					}
				} catch {
					// ignore malformed JSON
				}
			} else if (key === 'answers') {
				try {
					const parsed = JSON.parse(value);
					if (Array.isArray(parsed)) {
						out.answers = parsed;
					}
				} catch {
					// ignore malformed JSON
				}
			} else if (key === 'sort_order') {
				const num = Number(value);
				if (value !== '' && Number.isFinite(num)) {
					out.sort_order = num;
				}
			} else {
				if (value === 'true') out[key] = true;
				else if (value === 'false') out[key] = false;
				else out[key] = value;
			}
		}

		if (portfolioFiles.length > 0) {
			out.__new_portfolio = portfolioFiles;
		}
		if (photoFiles.length > 0) {
			out.photos = photoFiles;
		}
		return out;
	}

	return (await req.json()) as Record<string, unknown>;
}

export function extractErrorMessage(err: unknown, fallback: string): string {
	if (err instanceof Error && err.message) {
		return err.message;
	}
	return fallback;
}

function mapSortColumn(collection: CollectionName, rawKey: string, alias = ''): string | null {
	const prefix = alias ? `${alias}.` : '';
	if (rawKey === 'created' || rawKey === 'createdAt' || rawKey === 'created_at') return `${prefix}created_at`;
	if (rawKey === 'updated' || rawKey === 'updatedAt' || rawKey === 'updated_at') return `${prefix}updated_at`;
	if (collection === 'contractors' && rawKey === 'category') return `${prefix}category_id`;
	if (COLLECTION_COLUMNS[collection].has(rawKey)) return `${prefix}${rawKey}`;
	return null;
}

export function buildOrderByClause(collection: CollectionName, sortParam: string | null, alias = ''): string {
	const prefix = alias ? `${alias}.` : '';
	if (!sortParam) return `ORDER BY ${prefix}created_at DESC`;
	const parts: string[] = [];
	for (const part of sortParam.split(',')) {
		const trimmed = part.trim();
		if (!trimmed) continue;
		const desc = trimmed.startsWith('-');
		const rawKey = desc ? trimmed.slice(1) : trimmed;
		const col = mapSortColumn(collection, rawKey, alias);
		if (col) {
			parts.push(`${col} ${desc ? 'DESC' : 'ASC'}`);
		}
	}
	return parts.length > 0 ? `ORDER BY ${parts.join(', ')}` : `ORDER BY ${prefix}created_at DESC`;
}

function serializeRow(collection: CollectionName, row: Record<string, unknown>): Record<string, unknown> {
	const out: Record<string, unknown> = { ...row };
	if ('created_at' in out) {
		out.createdAt = out.created_at;
		delete out.created_at;
	}
	if ('updated_at' in out) {
		out.updatedAt = out.updated_at;
		delete out.updated_at;
	}
	if (collection === 'contractors') {
		out.category = out.category_id ?? '';
		delete out.category_id;
		if (out._cat_id) {
			out.expand = {
				category: {
					id: out._cat_id,
					name: out._cat_name,
					description: out._cat_description,
					icon: out._cat_icon,
					visible: out._cat_visible,
					sort_order: out._cat_sort_order,
				},
			};
		}
		delete out._cat_id;
		delete out._cat_name;
		delete out._cat_description;
		delete out._cat_icon;
		delete out._cat_visible;
		delete out._cat_sort_order;
	}
	return out;
}

export async function listCollectionRecords(
	collection: CollectionName,
	opts: {
		isAdmin: boolean;
		sort: string | null;
		perPage: number;
		category: string;
		location: string;
		q: string;
		key: string;
	},
): Promise<Record<string, unknown>[]> {
	const values: unknown[] = [];
	const where: string[] = [];

	if (collection === 'contractors') {
		if (!opts.isAdmin) {
			where.push('c.published = TRUE');
		}
		if (opts.category) {
			values.push(opts.category);
			where.push(`c.category_id = $${values.length}`);
		}
		if (opts.location) {
			values.push(`%${opts.location}%`);
			where.push(`(c.location ILIKE $${values.length} OR c.service_locations ILIKE $${values.length})`);
		}
		if (opts.q) {
			values.push(`%${opts.q}%`);
			where.push(
				`(c.name ILIKE $${values.length} OR c.description ILIKE $${values.length} OR c.services_offered ILIKE $${values.length})`,
			);
		}
		if (opts.key) {
			values.push(opts.key);
			where.push(`(c.id = $${values.length} OR c.slug = $${values.length})`);
		}

		values.push(opts.perPage);
		const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
		const orderSql = buildOrderByClause('contractors', opts.sort, 'c');

		const res = await query(
			`SELECT c.*,
				cat.id AS _cat_id,
				cat.name AS _cat_name,
				cat.description AS _cat_description,
				cat.icon AS _cat_icon,
				cat.visible AS _cat_visible,
				cat.sort_order AS _cat_sort_order
			 FROM contractors c
			 LEFT JOIN categories cat ON cat.id = c.category_id
			 ${whereSql}
			 ${orderSql}
			 LIMIT $${values.length}`,
			values,
		);
		return res.rows.map((r) => serializeRow('contractors', r));
	}

	values.push(opts.perPage);
	const orderSql = buildOrderByClause(collection, opts.sort);
	const res = await query(`SELECT * FROM ${collection} ${orderSql} LIMIT $${values.length}`, values);
	return res.rows.map((r) => serializeRow(collection, r));
}

function normalizeInput(collection: CollectionName, body: Record<string, unknown>): Record<string, unknown> {
	const allowed = COLLECTION_COLUMNS[collection];
	const data: Record<string, unknown> = {};

	for (const [key, val] of Object.entries(body)) {
		if (collection === 'contractors' && key === 'category') {
			data.category_id = val ? String(val) : null;
			continue;
		}
		if (!allowed.has(key)) continue;
		data[key] = val;
	}

	if (collection === 'contractors' && !data.slug && typeof data.name === 'string') {
		const baseSlug = data.name
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '');
		data.slug = `${baseSlug || 'contractor'}-${crypto.randomBytes(3).toString('hex')}`;
	}

	return data;
}

export async function createCollectionRecord(
	collection: CollectionName,
	body: Record<string, unknown>,
): Promise<Record<string, unknown>> {
	const data = normalizeInput(collection, body);

	if (collection === 'leads') {
		const subKey = typeof data.submission_key === 'string' ? data.submission_key.trim() : '';
		if (subKey) {
			const existing = await query('SELECT * FROM leads WHERE submission_key = $1 LIMIT 1', [subKey]);
			if (existing.rows[0]) {
				return serializeRow('leads', existing.rows[0]);
			}
		}
		if (!data.lead_code) {
			const randomNum = crypto.randomInt(100000, 999999);
			data.lead_code = `GRW-${randomNum}`;
		}
		if (typeof data.email !== 'string') data.email = '';
		if (typeof data.message !== 'string') data.message = '';
	}

	const id = crypto.randomUUID();
	const cols = ['id', ...Object.keys(data)];
	const values: unknown[] = [id];
	const placeholders: string[] = ['$1'];

	for (const col of Object.keys(data)) {
		const val = data[col];
		if (
			(collection === 'contractors' && col === 'portfolio') ||
			(collection === 'leads' && (col === 'answers' || col === 'photos'))
		) {
			values.push(JSON.stringify(Array.isArray(val) ? val : []));
			placeholders.push(`$${values.length}::jsonb`);
		} else {
			values.push(val);
			placeholders.push(`$${values.length}`);
		}
	}

	const res = await query(
		`INSERT INTO ${collection} (${cols.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`,
		values,
	);

	if (collection === 'contractors') {
		const hydrated = await listCollectionRecords('contractors', {
			isAdmin: true,
			sort: null,
			perPage: 1,
			category: '',
			location: '',
			q: '',
			key: id,
		});
		return hydrated[0] || serializeRow(collection, res.rows[0]);
	}

	return serializeRow(collection, res.rows[0]);
}

export async function updateCollectionRecord(
	collection: CollectionName,
	id: string,
	body: Record<string, unknown>,
): Promise<Record<string, unknown> | null> {
	const data = normalizeInput(collection, body);
	const keys = Object.keys(data);
	if (keys.length === 0) {
		const existing = await query(`SELECT * FROM ${collection} WHERE id = $1`, [id]);
		return existing.rows[0] ? serializeRow(collection, existing.rows[0]) : null;
	}

	const sets: string[] = [];
	const values: unknown[] = [];

	for (const col of keys) {
		const val = data[col];
		if (
			(collection === 'contractors' && col === 'portfolio') ||
			(collection === 'leads' && (col === 'answers' || col === 'photos'))
		) {
			values.push(JSON.stringify(Array.isArray(val) ? val : []));
			sets.push(`${col} = $${values.length}::jsonb`);
		} else {
			values.push(val);
			sets.push(`${col} = $${values.length}`);
		}
	}
	sets.push('updated_at = NOW()');
	values.push(id);

	const res = await query(
		`UPDATE ${collection} SET ${sets.join(', ')} WHERE id = $${values.length} RETURNING *`,
		values,
	);
	if (res.rowCount === 0) return null;

	if (collection === 'contractors') {
		const hydrated = await listCollectionRecords('contractors', {
			isAdmin: true,
			sort: null,
			perPage: 1,
			category: '',
			location: '',
			q: '',
			key: id,
		});
		return hydrated[0] || serializeRow(collection, res.rows[0]);
	}

	return serializeRow(collection, res.rows[0]);
}

export async function deleteCollectionRecord(collection: CollectionName, id: string): Promise<boolean> {
	const res = await query(`DELETE FROM ${collection} WHERE id = $1 RETURNING id`, [id]);
	return (res.rowCount || 0) > 0;
}
