'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Workspace } from '@/components/admin/workspace';

export default function AdminPage() {
	const auth = useAuth();
	const router = useRouter();
	const [verified, setVerified] = useState(false);

	useEffect(() => {
		if (auth.isLoading) return;

		if (!auth.isAuthed || auth.user?.role !== 'admin') {
			router.replace('/login?next=/admin');
		} else {
			setVerified(true);
		}
	}, [auth.isLoading, auth.isAuthed, auth.user, router]);

	if (auth.isLoading || !verified) {
		return (
			<main className="min-h-screen bg-[#f7f9fc] flex items-center justify-center p-6">
				<div className="flex items-center gap-3 text-sm font-medium text-slate-600">
					<span className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-[#0a58ca] animate-spin" />
					<span>Loading workspace...</span>
				</div>
			</main>
		);
	}

	return <Workspace />;
}
