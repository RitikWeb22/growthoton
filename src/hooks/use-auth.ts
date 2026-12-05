'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

export interface AuthUser {
	id: string;
	email: string;
	name: string;
	role: string;
	createdAt?: string;
}

const AUTH_CHANNEL = 'growthoton_auth_sync';

function broadcastAuthChange(user: AuthUser | null) {
	if (typeof window === 'undefined') return;
	try {
		const ch = new BroadcastChannel(AUTH_CHANNEL);
		ch.postMessage({ type: 'auth_update', user });
		ch.close();
	} catch {
		// BroadcastChannel unsupported
	}
}

export function useAuth() {
	const [user, setUser] = useState<AuthUser | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	const refresh = useCallback(async () => {
		try {
			const res = await fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' });
			if (res.ok) {
				const data = (await res.json()) as { user: AuthUser | null };
				setUser(data.user);
			} else {
				setUser(null);
			}
		} catch {
			setUser(null);
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		void refresh();

		if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
		const ch = new BroadcastChannel(AUTH_CHANNEL);
		ch.onmessage = (event: MessageEvent<{ type?: string; user?: AuthUser | null }>) => {
			if (event.data?.type === 'auth_update') {
				setUser(event.data.user ?? null);
			}
		};
		return () => ch.close();
	}, [refresh]);

	const login = useCallback(async (email: string, password: string, rememberMe = true) => {
		const res = await fetch('/api/auth/sign-in/email', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			credentials: 'include',
			body: JSON.stringify({ email: email.trim().toLowerCase(), password, rememberMe }),
		});
		const data = (await res.json().catch(() => ({}))) as {
			user?: AuthUser;
			message?: string;
			error?: string;
		};
		if (!res.ok || !data.user) {
			throw new Error(data.message || data.error || 'Invalid email or password.');
		}
		const sessionUser: AuthUser = {
			id: data.user.id,
			email: data.user.email,
			name: data.user.name || data.user.email.split('@')[0],
			role: data.user.role || 'admin',
		};
		setUser(sessionUser);
		broadcastAuthChange(sessionUser);
		return { record: sessionUser };
	}, []);

	const updateProfile = useCallback(async (input: { name: string; email: string }) => {
		const res = await fetch('/api/auth/me', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			credentials: 'include',
			body: JSON.stringify(input),
		});
		const data = (await res.json()) as { user?: AuthUser; error?: string };
		if (!res.ok || !data.user) {
			throw new Error(data.error || 'Unable to update profile');
		}
		setUser(data.user);
		broadcastAuthChange(data.user);
		return data.user;
	}, []);

	const changePassword = useCallback(
		async (input: { oldPassword: string; password: string; passwordConfirm: string }) => {
			const res = await fetch('/api/auth/password', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'include',
				body: JSON.stringify(input),
			});
			const data = (await res.json()) as { ok?: boolean; error?: string };
			if (!res.ok) {
				throw new Error(data.error || 'Unable to update password');
			}
			return true;
		},
		[],
	);

	const logout = useCallback(async () => {
		await fetch('/api/auth/sign-out', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			credentials: 'include',
			body: JSON.stringify({}),
		});
		setUser(null);
		broadcastAuthChange(null);
	}, []);

	return useMemo(
		() => ({
			user,
			isAuthed: Boolean(user),
			isLoading,
			login,
			updateProfile,
			changePassword,
			logout,
			refresh,
		}),
		[user, isLoading, login, updateProfile, changePassword, logout, refresh],
	);
}

export default useAuth;
