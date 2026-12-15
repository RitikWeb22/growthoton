'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageSquarePlus, X } from 'lucide-react';
import { InquiryForm } from '@/components/inquiry-form';

export function QuickRequestWidget() {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	const [tab, setTab] = useState<'quote' | 'marketing'>('quote');

	useEffect(() => {
		setOpen(false);
	}, [pathname]);

	useEffect(() => {
		if (!open) return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setOpen(false);
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [open]);

	if (pathname?.startsWith('/admin')) {
		return null;
	}

	return (
		<>
			<button
				type="button"
				className="qr-fab"
				onClick={() => setOpen((prev) => !prev)}
				aria-label={open ? 'Close request form' : 'Request a project quote or marketing service'}
				aria-expanded={open}
			>
				{open ? <X size={20} aria-hidden="true" /> : <MessageSquarePlus size={20} aria-hidden="true" />}
			</button>

			{open && (
				<div
					className="qr-backdrop"
					role="dialog"
					aria-modal="true"
					aria-labelledby="qr-dialog-title"
					onClick={(e) => {
						if (e.target === e.currentTarget) setOpen(false);
					}}
				>
					<div className="qr-panel">
						<div className="qr-head">
							<div>
								<h2 id="qr-dialog-title" className="qr-title">
									{tab === 'quote' ? 'Request a project quote' : 'Request digital marketing'}
								</h2>
								<p className="qr-sub">
									{tab === 'quote'
										? 'Share your project scope to connect with vetted local specialists.'
										: 'Get a tailored plan for Google Ads, Meta Ads, and Local SEO.'}
								</p>
							</div>
							<button
								type="button"
								className="qr-close"
								onClick={() => setOpen(false)}
								aria-label="Close popup"
							>
								<X size={18} aria-hidden="true" />
							</button>
						</div>

						<div className="qr-tabs" role="tablist" aria-label="Select request type">
							<button
								type="button"
								role="tab"
								aria-selected={tab === 'quote'}
								className={`qr-tab${tab === 'quote' ? ' is-active' : ''}`}
								onClick={() => setTab('quote')}
							>
								Project quote
							</button>
							<button
								type="button"
								role="tab"
								aria-selected={tab === 'marketing'}
								className={`qr-tab${tab === 'marketing' ? ' is-active' : ''}`}
								onClick={() => setTab('marketing')}
							>
								Digital marketing
							</button>
						</div>

						<div className="qr-body">
							<InquiryForm key={tab} kind={tab === 'quote' ? 'leads' : 'marketing_leads'} />
						</div>
					</div>
				</div>
			)}
		</>
	);
}
