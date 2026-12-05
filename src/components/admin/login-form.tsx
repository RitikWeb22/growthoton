'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export function LoginForm() {
	const auth = useAuth();
	const router = useRouter();
	const searchParams = useSearchParams();
	const nextPath = searchParams.get('next');
	const safeNext = nextPath && nextPath.startsWith('/admin') ? nextPath : '/admin';

	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [rememberMe, setRememberMe] = useState(true);
	const [showPassword, setShowPassword] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	useEffect(() => {
		if (!auth.isLoading && auth.isAuthed && auth.user?.role === 'admin') {
			router.replace(safeNext);
		}
	}, [auth.isLoading, auth.isAuthed, auth.user, router, safeNext]);

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setError('');

		if (!email.trim() || !password) {
			setError('Please enter your admin email and password.');
			return;
		}

		setBusy(true);
		try {
			const res = await auth.login(email, password, rememberMe);
			if (res.record.role !== 'admin') {
				await auth.logout();
				setError('This account does not have administrator access.');
				return;
			}
			router.replace(safeNext);
			router.refresh();
		} catch (err) {
			setError(err instanceof Error && err.message ? err.message : 'Invalid email or password.');
		} finally {
			setBusy(false);
		}
	}

	return (
		<section className="min-h-[calc(100vh-140px)] bg-[#f6f4ef] flex items-center justify-center px-4 py-12">
			<div className="w-full max-w-[420px] bg-white rounded-2xl p-8 border border-[#e3ded3] shadow-[0_18px_40px_-28px_rgba(16,24,38,0.28)]">
				<div className="flex items-center justify-between gap-3 mb-6">
					<Link href="/" className="inline-flex items-center gap-2.5">
						<span className="brand-mark shrink-0" aria-hidden="true">
							G
						</span>
						<span className="font-bold text-[15px] text-slate-900 tracking-tight">Growthoton</span>
					</Link>
					<span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf3ff] px-2.5 py-1 text-[11px] font-semibold text-[#0a58ca]">
						<ShieldCheck size={13} aria-hidden="true" />
						Admin Only
					</span>
				</div>

				<h1 className="text-[24px] font-bold text-[#101826] tracking-tight mb-1.5">Admin login</h1>
				<p className="text-[13.5px] text-slate-500 mb-6">
					Sign in with your administrator credentials to manage contractors, leads, and content.
				</p>

				{error && (
					<div
						role="alert"
						className="mb-4 flex items-start gap-2.5 rounded-lg bg-rose-50 border border-rose-200/80 px-3.5 py-2.5 text-[13px] text-rose-800"
					>
						<AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
						<span>{error}</span>
					</div>
				)}

				<form className="space-y-4" onSubmit={handleSubmit} noValidate>
					<div className="space-y-1.5">
						<label htmlFor="auth-email" className="block text-[13px] font-medium text-slate-700">
							Admin email
						</label>
						<input
							id="auth-email"
							name="email"
							type="email"
							required
							autoComplete="username"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							placeholder="admin@growthoton.com"
							className="w-full h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0a58ca] focus:ring-2 focus:ring-[#0a58ca]/15 outline-none transition-colors"
						/>
					</div>

					<div className="space-y-1.5">
						<label htmlFor="auth-password" className="block text-[13px] font-medium text-slate-700">
							Password
						</label>
						<div className="relative">
							<input
								id="auth-password"
								name="password"
								type={showPassword ? 'text' : 'password'}
								required
								autoComplete="current-password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								className="w-full h-10 pl-3 pr-10 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:bg-white focus:border-[#0a58ca] focus:ring-2 focus:ring-[#0a58ca]/15 outline-none transition-colors"
							/>
							<button
								type="button"
								onClick={() => setShowPassword((prev) => !prev)}
								aria-label={showPassword ? 'Hide password' : 'Show password'}
								className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
							>
								{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
							</button>
						</div>
					</div>

					<label className="flex items-center gap-2 text-[13px] text-slate-600 cursor-pointer select-none pt-0.5">
						<input
							type="checkbox"
							checked={rememberMe}
							onChange={(e) => setRememberMe(e.target.checked)}
							className="w-4 h-4 rounded border-slate-300 text-[#0a58ca] focus:ring-[#0a58ca]"
						/>
						<span>Keep me signed in</span>
					</label>

					<button
						type="submit"
						disabled={busy}
						className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0a58ca] hover:bg-[#0846a3] active:scale-[0.98] text-white text-sm font-semibold transition-all disabled:opacity-60"
					>
						{busy && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
						<span>{busy ? 'Signing in...' : 'Sign in to Admin'}</span>
					</button>
				</form>

				<div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
					<Link href="/" className="hover:text-slate-900 transition-colors">
						&larr; Back to website
					</Link>
					<span>Protected by Better Auth</span>
				</div>
			</div>
		</section>
	);
}
