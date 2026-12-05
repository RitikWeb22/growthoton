'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { MARKETING_BUDGET_TIERS, MARKETING_SERVICES } from '@/lib/marketplace-meta';

export function InquiryForm({
	kind,
	contractor = '',
	defaultService = '',
}: {
	kind: 'leads' | 'marketing_leads' | 'registrations';
	contractor?: string;
	defaultService?: string;
}) {
	const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
	const [errorMsg, setErrorMsg] = useState('');
	const categories = usePocketbaseRecords('categories', { sort: 'sort_order,name' });

	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const raw = Object.fromEntries(new FormData(form));
		if (raw.website) return;
		delete raw.website;

		setStatus('sending');
		setErrorMsg('');

		const payload: Record<string, unknown> = {
			...raw,
			status: 'New',
		};
		if (kind === 'leads' && contractor) {
			payload.contractor = contractor;
		}
		// Ensure email fallback if PocketBase collection still enforces email on older DB
		if (kind === 'marketing_leads' && !payload.email) {
			delete payload.email;
		}

		try {
			const res = await fetch(`/api/collections/${kind}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			});
			const json = (await res.json()) as { error?: string };
			if (!res.ok) {
				throw new Error(json.error || 'Unable to submit right now.');
			}
			setStatus('sent');
			form.reset();
			toast.success('Inquiry submitted. Our team will follow up shortly.');
		} catch (err) {
			const msg =
				err instanceof Error && err.message
					? err.message
					: 'Unable to submit right now. Please check required fields and try again.';
			setStatus('error');
			setErrorMsg(msg);
			toast.error(msg);
		}
	}

	return (
		<form className="inquiry-form" onSubmit={submit}>
			<label className="honeypot">
				Website
				<input name="website" tabIndex={-1} autoComplete="off" />
			</label>

			{kind === 'marketing_leads' ? (
				<>
					<div className="form-grid-2">
						<label>
							Your Name *
							<input name="name" type="text" required maxLength={200} placeholder="Full name" />
						</label>
						<label>
							Business Name *
							<input name="business" type="text" required maxLength={200} placeholder="Company or studio name" />
						</label>
					</div>

					<div className="form-grid-2">
						<label>
							Phone Number *
							<input name="phone" type="tel" required maxLength={100} placeholder="+91 98765 43210" />
						</label>
						<label>
							Email (optional)
							<input name="email" type="email" maxLength={200} placeholder="you@business.com" />
						</label>
					</div>

					<div className="form-grid-2">
						<label>
							Business Location *
							<input name="location" type="text" required maxLength={200} placeholder="City or service area" />
						</label>
						<label>
							Required Marketing Service *
							<select name="service" required defaultValue={defaultService}>
								<option value="">Select a service</option>
								{MARKETING_SERVICES.map((s) => (
									<option key={s.id} value={s.title}>
										{s.title}
									</option>
								))}
							</select>
						</label>
					</div>

					<label>
						Monthly Advertising Budget in ₹ (optional)
						<select name="budget" defaultValue="">
							<option value="">Prefer not to say / Flexible</option>
							{MARKETING_BUDGET_TIERS.map((tier) => (
								<option key={tier} value={tier}>
									{tier}
								</option>
							))}
						</select>
					</label>
				</>
			) : (
				<>
					<div className="form-grid-2">
						<label>
							{kind === 'registrations' ? 'Business Name *' : 'Your Name *'}
							<input
								name="name"
								type="text"
								required
								maxLength={200}
								placeholder={kind === 'registrations' ? 'Your company name' : 'Your full name'}
							/>
						</label>
						<label>
							Email Address *
							<input name="email" type="email" required maxLength={200} placeholder="you@example.com" />
						</label>
					</div>

					<div className="form-grid-2">
						<label>
							Phone / WhatsApp *
							<input name="phone" type="tel" required maxLength={100} placeholder="+91 98765 43210" />
						</label>
						<label>
							City or Service Location *
							<input name="location" type="text" required maxLength={200} placeholder="e.g. Delhi NCR" />
						</label>
					</div>

					<label>
						Service Category
						<select name="category" defaultValue="">
							<option value="">Choose a service category</option>
							{categories.records.map((c) => (
								<option key={c.id} value={c.name}>
									{c.name}
								</option>
							))}
						</select>
					</label>
				</>
			)}

			<label>
				{kind === 'registrations'
					? 'Describe your services, experience & service areas *'
					: kind === 'marketing_leads'
						? 'Goals & Requirements *'
						: 'Project Details & Timeline *'}
				<textarea
					name="message"
					required
					maxLength={10000}
					rows={4}
					placeholder={
						kind === 'registrations'
							? 'Tell us about your core trade, portfolio highlights, and cities you serve...'
							: kind === 'marketing_leads'
								? 'Tell us about your business, target locations, and lead goals...'
								: 'Describe your project scope, location, and preferred timeline...'
					}
				/>
			</label>

			<label className="consent">
				<input type="checkbox" required />
				<span>
					I agree to be contacted regarding this inquiry. My contact details are kept private and never published
					publicly.
				</span>
			</label>

			<button type="submit" className="btn-primary" disabled={status === 'sending'}>
				{status === 'sending' ? (
					<>
						<Loader2 size={17} className="animate-spin" />
						<span>Submitting...</span>
					</>
				) : (
					<span>
						{kind === 'registrations'
							? 'Submit Business Application'
							: kind === 'marketing_leads'
								? 'Request Marketing Consultation'
								: 'Submit Project Inquiry'}
					</span>
				)}
			</button>

			{status === 'sent' && (
				<div className="status-banner success" role="status" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
					<CheckCircle2 size={18} />
					<span>Thank you! Your submission has been received and routed to our team.</span>
				</div>
			)}

			{status === 'error' && (
				<div className="status-banner error" role="alert">
					{errorMsg}
				</div>
			)}
		</form>
	);
}
