import { betterAuth } from 'better-auth';
import { nextCookies } from 'better-auth/next-js';
import { getPool } from '@/lib/db';

const secret =
	process.env.BETTER_AUTH_SECRET ||
	process.env.AUTH_SECRET_KEY ||
	process.env.JWT_SECRET ||
	'growthoton-dev-secret-change-in-production-2026';

const baseURL = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const auth = betterAuth({
	database: getPool(),
	secret,
	baseURL,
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
