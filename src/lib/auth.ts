import { betterAuth } from 'better-auth';
import { nextCookies } from 'better-auth/next-js';
import { getPool } from '@/lib/db';

const secret =
	process.env.BETTER_AUTH_SECRET ||
	process.env.AUTH_SECRET_KEY ||
	process.env.JWT_SECRET ||
	'growthoton-dev-secret-change-in-production-2026';

const explicitBaseURL = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL || undefined;

const STATIC_TRUSTED_ORIGINS = [
	'https://www.growthoton.com',
	'https://growthoton.com',
	'http://localhost:3000',
	'http://127.0.0.1:3000',
	...(explicitBaseURL ? [explicitBaseURL.replace(/\/+$/, '')] : []),
	...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
];

export const auth = betterAuth({
	database: getPool(),
	secret,
	...(explicitBaseURL ? { baseURL: explicitBaseURL } : {}),
	trustedOrigins: (request) => {
		const origins = new Set(STATIC_TRUSTED_ORIGINS);
		const host = request?.headers.get('x-forwarded-host') || request?.headers.get('host');
		const proto = request?.headers.get('x-forwarded-proto') || 'https';
		if (host) {
			origins.add(`${proto}://${host}`);
			origins.add(`https://${host}`);
		}
		return Array.from(origins);
	},
	emailAndPassword: {
		enabled: true,
		disableSignUp: true,
		minPasswordLength: 6,
	},
	user: {
		additionalFields: {
			role: {
				type: 'string',
				required: false,
				defaultValue: 'admin',
				input: false,
			},
		},
	},
	session: {
		expiresIn: 60 * 60 * 24 * 7, // 7 days
		updateAge: 60 * 60 * 24, // refresh daily
	},
	plugins: [nextCookies()],
});
