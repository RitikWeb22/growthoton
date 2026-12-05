/**
 * In-memory rate limiter for `/api/*` resource routes.
 */

export type RateLimitVerdict = {
	isLimited: boolean;
	limit: number;
	remaining: number;
	resetSeconds: number;
};

const store = new Map<string, { count: number; resetTime: number }>();
const WINDOW_SECONDS = 5 * 60;
const MAX_REQUESTS_PER_WINDOW = 100;

export const clientAddress = (request: Request): string => {
	const xRealIp = request.headers.get('x-real-ip');
	const xForwardedFor = request.headers.get('x-forwarded-for');
	if (xRealIp) return xRealIp.trim();
	if (xForwardedFor) return xForwardedFor.split(',')[0].trim();
	return '127.0.0.1';
};

export const addressBucket = (address: string | undefined): string => {
	return address || 'unknown';
};

export const clientIdentifier = (request: Request): string => {
	return clientAddress(request);
};

export const consumeRateLimit = async (
	key: string,
	limit = MAX_REQUESTS_PER_WINDOW,
	windowSeconds = WINDOW_SECONDS,
): Promise<RateLimitVerdict> => {
	const now = Date.now();
	const entry = store.get(key);

	if (!entry || now > entry.resetTime) {
		const resetTime = now + windowSeconds * 1000;
		store.set(key, { count: 1, resetTime });
		return {
			isLimited: false,
			limit,
			remaining: limit - 1,
			resetSeconds: windowSeconds,
		};
	}

	entry.count += 1;
	const remaining = Math.max(0, limit - entry.count);
	const resetSeconds = Math.ceil((entry.resetTime - now) / 1000);

	return {
		isLimited: entry.count > limit,
		limit,
		remaining,
		resetSeconds,
	};
};

export const rateLimitHeaders = (verdict: RateLimitVerdict): Record<string, string> => ({
	'RateLimit-Limit': String(verdict.limit),
	'RateLimit-Remaining': String(verdict.remaining),
	'RateLimit-Reset': String(verdict.resetSeconds),
});
