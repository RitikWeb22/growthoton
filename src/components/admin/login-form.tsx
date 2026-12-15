'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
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
			setError('Enter your admin email and password.');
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
		<section className="min-h-[calc(100vh-140px)] bg-[#F7F5F3] flex items-center justify-center px-4 py-12">
			<div className="w-full max-w-[420px] bg-white rounded-lg p-8 border border-[#E4E4E7]">
				<div className="mb-6">
					<Link href="/" className="inline-flex items-center gap-2.5">
						<span className="brand-mark shrink-0" aria-hidden="true">
							<img src="/logo.png" alt="" className="brand-logo-img" width={40} height={40} />
						</span>
						<span className="font-display font-semibold text-[16px] text-[#18181B] tracking-tight">
							Growthoton
						</span>
					</Link>
				</div>

				<h1 className="font-display text-[24px] font-semibold text-[#18181B] tracking-[-0.025em] mb-1.5">
					Admin sign in
				</h1>
				<p className="text-[14px] text-[#52525B] leading-relaxed mb-6">
					Sign in to manage specialists, inquiries, and site content.
				</p>

				{error && (
					<div
						role="alert"
						className="mb-4 flex items-start gap-2.5 rounded-md bg-[#FFDAD6] px-3.5 py-2.5 text-[13px] text-[#93000A]"
					>
						<AlertCircle size={16} className="shrink-0 mt-0.5 text-[#BA1A1A]" aria-hidden="true" />
						<span>{error}</span>
					</div>
				)}

				<form className="space-y-4" onSubmit={handleSubmit} noValidate>
					<div className="space-y-1.5">
						<label htmlFor="auth-email" className="block text-[13px] font-medium text-[#18181B]">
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
							className="w-full h-10 px-3 rounded-md bg-[#F7F5F3] border border-[#E4E4E7] text-sm text-[#18181B] placeholder:text-[#71717A] focus:bg-white focus:border-[#18181B] outline-none transition-colors duration-150"
						/>
					</div>

					<div className="space-y-1.5">
						<label htmlFor="auth-password" className="block text-[13px] font-medium text-[#18181B]">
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
								className="w-full h-10 pl-3 pr-10 rounded-md bg-[#F7F5F3] border border-[#E4E4E7] text-sm text-[#18181B] focus:bg-white focus:border-[#18181B] outline-none transition-colors duration-150"
							/>
							<button
								type="button"
								onClick={() => setShowPassword((prev) => !prev)}
								aria-label={showPassword ? 'Hide password' : 'Show password'}
								className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#71717A] hover:text-[#18181B] active:scale-95 transition-all duration-100"
							>
								{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
							</button>
						</div>
					</div>

					<label className="flex items-center gap-2 text-[13px] text-[#52525B] cursor-pointer select-none pt-0.5">
						<input
							type="checkbox"
							checked={rememberMe}
							onChange={(e) => setRememberMe(e.target.checked)}
							className="w-4 h-4 rounded border-[#E4E4E7] accent-[#18181B]"
						/>
						<span>Keep me signed in</span>
					</label>

					<button
						type="submit"
						disabled={busy}
						className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-md bg-[#18181B] hover:bg-[#27272A] active:scale-[0.98] text-white text-sm font-medium transition-all duration-100 disabled:opacity-60"
					>
						{busy && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
						<span>{busy ? 'Signing in...' : 'Sign in'}</span>
					</button>
				</form>

				<div className="mt-5 pt-4 border-t border-[#E4E4E7] flex items-center justify-between text-xs text-[#52525B]">
					<Link href="/" className="hover:text-[#18181B] transition-colors duration-150">
						Back to website
					</Link>
				</div>
			</div>
		</section>
	);
}
