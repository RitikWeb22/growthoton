'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageSquarePlus, X } from 'lucide-react';
import { CustomerRequirementForm } from '@/components/customer-requirement-form';
import { InquiryForm } from '@/components/inquiry-form';

export function QuickRequestWidget() {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	const [tab, setTab] = useState<'quote' | 'marketing'>('quote');
	const autoOpenedRef = useRef(false);

	// Automatically open the popup once on every fresh page load (public pages only)
	useEffect(() => {
		if (autoOpenedRef.current) return;
		if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/login') || pathname.startsWith('/quote')) {
			return;
		}
		autoOpenedRef.current = true;
		const timer = window.setTimeout(() => {
			setOpen(true);
		}, 600);
		return () => window.clearTimeout(timer);
	}, [pathname]);

	useEffect(() => {
		if (!open) return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setOpen(false);
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [open]);

	if (pathname?.startsWith('/admin') || pathname?.startsWith('/login')) {
		return null;
	}

	return (
		<>
			<button
				type="button"
				className="qr-fab"
				onClick={() => setOpen((prev) => !prev)}
				aria-label={open ? 'Close request form' : 'Find matching contractors or request marketing'}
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
									{tab === 'quote' ? 'Find matching contractors' : 'Request digital marketing'}
								</h2>
								<p className="qr-sub">
									{tab === 'quote'
										? 'Answer a few quick questions to get matched with vetted local specialists.'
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
								Find contractors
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
							{tab === 'quote' ? (
								<CustomerRequirementForm compact />
							) : (
								<InquiryForm key="marketing" kind="marketing_leads" />
							)}
						</div>
					</div>
				</div>
			)}
		</>
	);
}
