import { Pool, type QueryResult, type QueryResultRow } from 'pg';

declare global {
	// eslint-disable-next-line no-var
	var pgPool: Pool | undefined;
	// eslint-disable-next-line no-var
	var pgSchemaReady: Promise<void> | undefined;
}

function createPool(): Pool {
	const connectionString = process.env.DATABASE_URL;
	if (!connectionString) {
		throw new Error('DATABASE_URL is not configured in .env');
	}

	const needsSsl =
		connectionString.includes('sslmode=require') ||
		(!connectionString.includes('localhost') && !connectionString.includes('127.0.0.1'));

	return new Pool({
		connectionString,
		ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
		max: 10,
		idleTimeoutMillis: 30_000,
		connectionTimeoutMillis: 10_000,
	});
}

export function getPool(): Pool {
	if (!globalThis.pgPool) {
		globalThis.pgPool = createPool();
	}
	return globalThis.pgPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
	text: string,
	params?: unknown[],
): Promise<QueryResult<T>> {
	return getPool().query<T>(text, params);
}

const SCHEMA_SQL = `
-- Better Auth core tables
CREATE TABLE IF NOT EXISTS "user" (
	"id" TEXT PRIMARY KEY,
	"name" TEXT NOT NULL,
	"email" TEXT NOT NULL UNIQUE,
	"emailVerified" BOOLEAN NOT NULL DEFAULT FALSE,
	"image" TEXT,
	"role" TEXT NOT NULL DEFAULT 'admin',
	"createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	"updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "session" (
	"id" TEXT PRIMARY KEY,
	"expiresAt" TIMESTAMPTZ NOT NULL,
	"token" TEXT NOT NULL UNIQUE,
	"createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	"updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	"ipAddress" TEXT,
	"userAgent" TEXT,
	"userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "account" (
	"id" TEXT PRIMARY KEY,
	"accountId" TEXT NOT NULL,
	"providerId" TEXT NOT NULL,
	"userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
	"accessToken" TEXT,
	"refreshToken" TEXT,
	"idToken" TEXT,
	"accessTokenExpiresAt" TIMESTAMPTZ,
	"refreshTokenExpiresAt" TIMESTAMPTZ,
	"scope" TEXT,
	"password" TEXT,
	"createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	"updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "verification" (
	"id" TEXT PRIMARY KEY,
	"identifier" TEXT NOT NULL,
	"value" TEXT NOT NULL,
	"expiresAt" TIMESTAMPTZ NOT NULL,
	"createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	"updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "session_userId_idx" ON "session"("userId");
CREATE INDEX IF NOT EXISTS "account_userId_idx" ON "account"("userId");

-- Application tables
CREATE TABLE IF NOT EXISTS categories (
	id TEXT PRIMARY KEY,
	name TEXT NOT NULL,
	description TEXT NOT NULL DEFAULT '',
	icon TEXT NOT NULL DEFAULT 'Layers',
	visible BOOLEAN NOT NULL DEFAULT TRUE,
	sort_order INTEGER NOT NULL DEFAULT 10,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contractors (
	id TEXT PRIMARY KEY,
	name TEXT NOT NULL,
	slug TEXT NOT NULL UNIQUE,
	category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
	location TEXT NOT NULL,
	description TEXT NOT NULL DEFAULT '',
	phone TEXT NOT NULL DEFAULT '',
	whatsapp TEXT NOT NULL DEFAULT '',
	email TEXT NOT NULL DEFAULT '',
	website TEXT NOT NULL DEFAULT '',
	services_offered TEXT NOT NULL DEFAULT '',
	service_locations TEXT NOT NULL DEFAULT '',
	logo TEXT NOT NULL DEFAULT '',
	cover_image TEXT NOT NULL DEFAULT '',
	portfolio JSONB NOT NULL DEFAULT '[]'::jsonb,
	verified BOOLEAN NOT NULL DEFAULT FALSE,
	featured BOOLEAN NOT NULL DEFAULT FALSE,
	published BOOLEAN NOT NULL DEFAULT FALSE,
	accepts_leads BOOLEAN NOT NULL DEFAULT TRUE,
	service_pincodes TEXT NOT NULL DEFAULT '',
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE contractors ADD COLUMN IF NOT EXISTS accepts_leads BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE contractors ADD COLUMN IF NOT EXISTS service_pincodes TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS contractors_category_idx ON contractors(category_id);
CREATE INDEX IF NOT EXISTS contractors_published_idx ON contractors(published);

CREATE TABLE IF NOT EXISTS leads (
	id TEXT PRIMARY KEY,
	lead_code TEXT NOT NULL DEFAULT '',
	name TEXT NOT NULL,
	email TEXT NOT NULL DEFAULT '',
	phone TEXT NOT NULL DEFAULT '',
	pincode TEXT NOT NULL DEFAULT '',
	city TEXT NOT NULL DEFAULT '',
	locality TEXT NOT NULL DEFAULT '',
	location TEXT NOT NULL DEFAULT '',
	category TEXT NOT NULL DEFAULT '',
	message TEXT NOT NULL DEFAULT '',
	answers JSONB NOT NULL DEFAULT '[]'::jsonb,
	photos JSONB NOT NULL DEFAULT '[]'::jsonb,
	submission_key TEXT NOT NULL DEFAULT '',
	contractor TEXT NOT NULL DEFAULT '',
	status TEXT NOT NULL DEFAULT 'New',
	notes TEXT NOT NULL DEFAULT '',
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE leads ADD COLUMN IF NOT EXISTS lead_code TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS pincode TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS city TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS locality TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS answers JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS photos JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS submission_key TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS leads_pincode_idx ON leads(pincode);
CREATE INDEX IF NOT EXISTS leads_submission_key_idx ON leads(submission_key);

CREATE TABLE IF NOT EXISTS marketing_leads (
	id TEXT PRIMARY KEY,
	name TEXT NOT NULL,
	email TEXT NOT NULL DEFAULT '',
	phone TEXT NOT NULL DEFAULT '',
	business TEXT NOT NULL DEFAULT '',
	location TEXT NOT NULL DEFAULT '',
	service TEXT NOT NULL DEFAULT '',
	budget TEXT NOT NULL DEFAULT '',
	message TEXT NOT NULL,
	status TEXT NOT NULL DEFAULT 'New',
	follow_up_date TEXT NOT NULL DEFAULT '',
	notes TEXT NOT NULL DEFAULT '',
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS registrations (
	id TEXT PRIMARY KEY,
	name TEXT NOT NULL,
	email TEXT NOT NULL,
	phone TEXT NOT NULL DEFAULT '',
	location TEXT NOT NULL,
	category TEXT NOT NULL DEFAULT '',
	message TEXT NOT NULL,
	status TEXT NOT NULL DEFAULT 'New',
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS content (
	id TEXT PRIMARY KEY,
	key TEXT NOT NULL UNIQUE,
	title TEXT NOT NULL,
	body TEXT NOT NULL DEFAULT '',
	subtitle TEXT NOT NULL DEFAULT '',
	phone TEXT NOT NULL DEFAULT '',
	whatsapp TEXT NOT NULL DEFAULT '',
	email TEXT NOT NULL DEFAULT '',
	address TEXT NOT NULL DEFAULT '',
	instagram TEXT NOT NULL DEFAULT '',
	twitter TEXT NOT NULL DEFAULT '',
	linkedin TEXT NOT NULL DEFAULT '',
	facebook TEXT NOT NULL DEFAULT '',
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

export async function ensureSchema(): Promise<void> {
	if (!globalThis.pgSchemaReady) {
		globalThis.pgSchemaReady = getPool()
			.query(SCHEMA_SQL)
			.then(() => undefined)
			.catch((err) => {
				globalThis.pgSchemaReady = undefined;
				throw err;
			});
	}
	return globalThis.pgSchemaReady;
}
