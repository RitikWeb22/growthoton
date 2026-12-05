import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LoginForm } from '@/components/admin/login-form';

export const metadata: Metadata = {
	title: 'Admin sign in — Growthoton',
	description: 'Sign in to the Growthoton administration workspace.',
	robots: {
		index: false,
		follow: false,
	},
};

export default function LoginPage() {
	return (
		<main>
			<Suspense
				fallback={
					<section className="min-h-[calc(100vh-140px)] bg-[#f7f9fc] flex items-center justify-center">
						<div className="w-6 h-6 rounded-full border-2 border-slate-300 border-t-[#0a58ca] animate-spin" />
					</section>
				}
			>
				<LoginForm />
			</Suspense>
		</main>
	);
}
