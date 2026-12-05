'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, MessageCircle, Phone, Plus, Search, Trash2 } from 'lucide-react';
import type { DbRecord, usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import {
	LEAD_STATUSES,
	MARKETING_BUDGET_TIERS,
	MARKETING_SERVICES,
	MARKETING_STATUSES,
	REGISTRATION_STATUSES,
	getTelUrl,
	getWhatsAppUrl,
} from '@/lib/marketplace-meta';
import {
	AdminButton,
	AdminInput,
	AdminSelect,
	AdminTextarea,
	ConfirmDialog,
	Field,
	FormErrorBanner,
	FormSection,
	Modal,
	StatusPill,
} from './shared';

function CreateLeadModal({
	categories,
	contractors,
	onClose,
	onCreate,
}: {
	categories: DbRecord[];
	contractors: DbRecord[];
	onClose: () => void;
	onCreate: (payload: Record<string, unknown>) => Promise<void>;
}) {
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [phone, setPhone] = useState('');
	const [location, setLocation] = useState('');
	const [category, setCategory] = useState('');
	const [contractor, setContractor] = useState('');
	const [status, setStatus] = useState<string>('New');
	const [message, setMessage] = useState('');
	const [notes, setNotes] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setError('');
		if (!name.trim()) {
			setError('Customer name is required.');
			return;
		}
		if (!email.trim()) {
			setError('Customer email is required.');
			return;
		}
		if (!message.trim()) {
			setError('Project details are required.');
			return;
		}

		setBusy(true);
		try {
			await onCreate({
				name: name.trim(),
				email: email.trim(),
				phone: phone.trim(),
				location: location.trim(),
				category,
				contractor,
				status: contractor && status === 'New' ? 'Assigned' : status,
				message: message.trim(),
				notes: notes.trim(),
			});
			onClose();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unable to create lead.');
		} finally {
			setBusy(false);
		}
	}

	return (
		<Modal title="Add customer lead" onClose={onClose}>
			<form className="space-y-4" onSubmit={handleSubmit} noValidate>
				<FormErrorBanner message={error} />

				<FormSection title="Customer details">
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<Field label="Customer name" htmlFor="lead-name" required>
							<AdminInput id="lead-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Lee" required />
						</Field>
						<Field label="Email address" htmlFor="lead-email" required>
							<AdminInput
								id="lead-email"
								type="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								placeholder="jordan@example.com"
								required
							/>
						</Field>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<Field label="Phone number" htmlFor="lead-phone">
							<AdminInput id="lead-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
						</Field>
						<Field label="Location" htmlFor="lead-location">
							<AdminInput id="lead-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Delhi NCR" />
						</Field>
					</div>
				</FormSection>

				<FormSection title="Project & dispatch">
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
						<Field label="Service category" htmlFor="lead-cat">
							<AdminSelect id="lead-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
								<option value="">General</option>
								{categories.map((cat) => (
									<option key={cat.id} value={cat.name}>
										{cat.name}
									</option>
								))}
							</AdminSelect>
						</Field>
						<Field label="Status" htmlFor="lead-status">
							<AdminSelect id="lead-status" value={status} onChange={(e) => setStatus(e.target.value)}>
								{LEAD_STATUSES.map((s) => (
									<option key={s} value={s}>
										{s}
									</option>
								))}
							</AdminSelect>
						</Field>
						<Field label="Assign contractor" htmlFor="lead-contractor">
							<AdminSelect id="lead-contractor" value={contractor} onChange={(e) => setContractor(e.target.value)}>
								<option value="">Unassigned</option>
								{contractors.map((c) => (
									<option key={c.id} value={c.id}>
										{c.name}
									</option>
								))}
							</AdminSelect>
						</Field>
					</div>

					<Field label="Project details" htmlFor="lead-message" required>
						<AdminTextarea
							id="lead-message"
							rows={3}
							value={message}
							onChange={(e) => setMessage(e.target.value)}
							placeholder="Scope, timeline, and site notes"
							required
						/>
					</Field>

					<Field label="Internal notes" htmlFor="lead-notes">
						<AdminTextarea
							id="lead-notes"
							rows={2}
							value={notes}
							onChange={(e) => setNotes(e.target.value)}
							placeholder="Follow-up instructions for the team"
						/>
					</Field>
				</FormSection>

				<div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
					<AdminButton type="button" variant="secondary" onClick={onClose} disabled={busy}>
						Cancel
					</AdminButton>
					<AdminButton type="submit" variant="primary" loading={busy}>
						Create lead
					</AdminButton>
				</div>
			</form>
		</Modal>
	);
}

function EditLeadModal({
	lead,
	contractors,
	onClose,
	onSave,
	onRequestDelete,
}: {
	lead: DbRecord;
	contractors: DbRecord[];
	onClose: () => void;
	onSave: (id: string, payload: Record<string, unknown>) => Promise<void>;
	onRequestDelete: (lead: DbRecord) => void;
}) {
	const [status, setStatus] = useState(String(lead.status || 'New'));
	const [contractor, setContractor] = useState(String(lead.contractor || ''));
	const [notes, setNotes] = useState(String(lead.notes || ''));
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	function handleContractorChange(nextContractor: string) {
		setContractor(nextContractor);
		if (nextContractor && status === 'New') {
			setStatus('Assigned');
		}
	}

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setError('');
		setBusy(true);
		try {
			await onSave(lead.id, { status, contractor, notes: notes.trim() });
			onClose();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unable to update lead.');
		} finally {
			setBusy(false);
		}
	}

	return (
		<Modal title={`Lead: ${lead.name}`} onClose={onClose}>
			<div className="space-y-4">
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 border border-slate-200/75 rounded-xl text-sm">
					<div>
						<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Email</div>
						<div className="font-medium text-slate-900 mt-0.5">{lead.email || '—'}</div>
					</div>
					<div>
						<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Phone</div>
						<div className="font-medium text-slate-900 mt-0.5 tabular-nums">{lead.phone || '—'}</div>
					</div>
					<div>
						<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Location</div>
						<div className="font-medium text-slate-900 mt-0.5">{lead.location || '—'}</div>
					</div>
					<div>
						<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Service category</div>
						<div className="font-medium text-slate-900 mt-0.5">{lead.category || '—'}</div>
					</div>
				</div>

				{lead.message && (
					<div>
						<div className="text-xs font-semibold text-slate-500 mb-1.5">Project details</div>
						<div className="p-3.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
							{lead.message}
						</div>
					</div>
				)}

				<form className="space-y-4" onSubmit={handleSubmit}>
					<FormErrorBanner message={error} />

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<Field label="Lead status" htmlFor="edit-lead-status">
							<AdminSelect id="edit-lead-status" value={status} onChange={(e) => setStatus(e.target.value)}>
								{LEAD_STATUSES.map((s) => (
									<option key={s} value={s}>
										{s}
									</option>
								))}
							</AdminSelect>
						</Field>
						<Field label="Assign contractor" htmlFor="edit-lead-contractor">
							<AdminSelect
								id="edit-lead-contractor"
								value={contractor}
								onChange={(e) => handleContractorChange(e.target.value)}
							>
								<option value="">Unassigned</option>
								{contractors.map((c) => (
									<option key={c.id} value={c.id}>
										{c.name} ({c.location})
									</option>
								))}
							</AdminSelect>
						</Field>
					</div>

					<Field label="Internal notes" htmlFor="edit-lead-notes">
						<AdminTextarea
							id="edit-lead-notes"
							rows={3}
							value={notes}
							onChange={(e) => setNotes(e.target.value)}
							placeholder="Call notes, follow-up details..."
						/>
					</Field>

					<div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
						<button
							type="button"
							onClick={() => onRequestDelete(lead)}
							className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 px-3 py-2 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors"
						>
							<Trash2 size={14} aria-hidden="true" />
							<span>Delete lead</span>
						</button>
						<div className="flex items-center gap-2">
							<AdminButton type="button" variant="secondary" onClick={onClose} disabled={busy}>
								Close
							</AdminButton>
							<AdminButton type="submit" variant="primary" loading={busy}>
								Save updates
							</AdminButton>
						</div>
					</div>
				</form>
			</div>
		</Modal>
	);
}

export function LeadsManager({
	records,
	contractors,
	categories = [],
	notify,
}: {
	records: ReturnType<typeof usePocketbaseRecords>;
	contractors: DbRecord[];
	categories?: DbRecord[];
	notify: (t: 'success' | 'error', m: string) => void;
}) {
	const [statusFilter, setStatusFilter] = useState('');
	const [search, setSearch] = useState('');
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [createOpen, setCreateOpen] = useState(false);
	const [deleteTarget, setDeleteTarget] = useState<DbRecord | null>(null);
	const [deleting, setDeleting] = useState(false);

	const selected = selectedId ? records.records.find((l) => l.id === selectedId) || null : null;

	const counts = {
		all: records.records.length,
		...Object.fromEntries(
			LEAD_STATUSES.map((s) => [s, records.records.filter((l) => (l.status || 'New') === s).length]),
		),
	} as Record<string, number>;

	const filtered = records.records.filter((l) => {
		const status = l.status || 'New';
		if (statusFilter && status !== statusFilter) return false;
		const q = search.trim().toLowerCase();
		if (!q) return true;
		return (
			String(l.name || '').toLowerCase().includes(q) ||
			String(l.email || '').toLowerCase().includes(q) ||
			String(l.location || '').toLowerCase().includes(q) ||
			String(l.category || '').toLowerCase().includes(q)
		);
	});

	async function handleCreate(payload: Record<string, unknown>) {
		await records.create(payload);
		notify('success', 'Customer lead added.');
	}

	async function handleUpdate(id: string, payload: Record<string, unknown>) {
		await records.update(id, payload);
		notify('success', 'Customer lead updated.');
	}

	async function quickStatus(lead: DbRecord, nextStatus: string) {
		try {
			await records.update(lead.id, { status: nextStatus });
			notify('success', `Marked ${lead.name} as ${nextStatus}.`);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to update status.');
		}
	}

	async function confirmDelete() {
		if (!deleteTarget) return;
		setDeleting(true);
		try {
			await records.remove(deleteTarget.id);
			if (selectedId === deleteTarget.id) setSelectedId(null);
			notify('success', 'Customer lead deleted.');
			setDeleteTarget(null);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to delete lead.');
		} finally {
			setDeleting(false);
		}
	}

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="relative flex-1 min-w-[240px] max-w-md">
					<Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
					<input
						type="search"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search customer, email, service, or city..."
						aria-label="Search customer leads"
						className="w-full h-9 pl-9 pr-3 bg-white border border-slate-200 rounded-lg text-sm focus:border-[#0a58ca] focus:ring-2 focus:ring-[#0a58ca]/15 outline-none transition-colors"
					/>
				</div>

				<div className="flex flex-wrap items-center gap-2.5">
					<div
						className="inline-flex flex-wrap items-center gap-1 bg-white border border-slate-200/80 rounded-lg p-1"
						role="group"
						aria-label="Filter by lead status"
					>
						<button
							type="button"
							onClick={() => setStatusFilter('')}
							className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
								statusFilter === ''
									? 'bg-[#ebf3ff] text-[#0a58ca]'
									: 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
							}`}
						>
							<span>All</span>
							<span className="tabular-nums text-[11px] opacity-80">{counts.all}</span>
						</button>
						{LEAD_STATUSES.map((s) => {
							const active = statusFilter === s;
							return (
								<button
									key={s}
									type="button"
									onClick={() => setStatusFilter(s)}
									className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
										active
											? 'bg-[#ebf3ff] text-[#0a58ca]'
											: 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
									}`}
								>
									<span>{s}</span>
									<span className="tabular-nums text-[11px] opacity-80">{counts[s] ?? 0}</span>
								</button>
							);
						})}
					</div>

					<AdminButton type="button" size="sm" onClick={() => setCreateOpen(true)}>
						<Plus size={14} aria-hidden="true" />
						<span>Add lead</span>
					</AdminButton>
				</div>
			</div>

			<div className="bg-white border border-slate-200/80 rounded-xl overflow-x-auto">
				<table className="w-full text-left text-sm">
					<thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
						<tr>
							<th className="p-3.5">Customer</th>
							<th className="p-3.5">Service &amp; location</th>
							<th className="p-3.5">Assigned contractor</th>
							<th className="p-3.5">Status</th>
							<th className="p-3.5">Contact</th>
							<th className="p-3.5 text-right">Manage</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						{filtered.length === 0 ? (
							<tr>
								<td colSpan={6} className="p-10 text-center text-slate-500">
									No customer leads match your current filter.
								</td>
							</tr>
						) : (
							filtered.map((l) => {
								const assigned = contractors.find((c) => c.id === l.contractor);
								const tel = getTelUrl(l.phone);
								const wa = getWhatsAppUrl(l.phone, `Hello ${l.name}, following up on your Growthoton inquiry.`);
								const createdDate = l.createdAt || l.created;
								return (
									<tr key={l.id} className="hover:bg-slate-50/70 transition-colors">
										<td className="p-3.5">
											<div className="font-semibold text-slate-900">{l.name}</div>
											<div className="text-xs text-slate-500 tabular-nums">
												{l.email}
												{createdDate ? ` · ${new Date(createdDate).toLocaleDateString()}` : ''}
											</div>
										</td>
										<td className="p-3.5 text-slate-600">
											<div>{l.category || 'General'}</div>
											<div className="text-xs text-slate-400">{l.location || '—'}</div>
										</td>
										<td className="p-3.5">
											{assigned?.name || l.contractor ? (
												<span className="text-slate-800 font-medium">{assigned?.name || l.contractor}</span>
											) : (
												<span className="text-xs font-medium text-slate-400">Unassigned</span>
											)}
										</td>
										<td className="p-3.5">
											<select
												value={l.status || 'New'}
												aria-label={`Status for ${l.name}`}
												onChange={(e) => void quickStatus(l, e.target.value)}
												className="text-xs font-semibold border border-slate-200 rounded-md px-2 py-1 bg-white text-slate-700 focus:border-[#0a58ca] outline-none"
											>
												{LEAD_STATUSES.map((s) => (
													<option key={s} value={s}>
														{s}
													</option>
												))}
											</select>
										</td>
										<td className="p-3.5">
											<div className="flex gap-1.5">
												{tel && (
													<a
														href={tel}
														className="p-1.5 border border-slate-200 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-50"
														aria-label={`Call ${l.name}`}
														title="Call"
													>
														<Phone size={14} />
													</a>
												)}
												{wa && (
													<a
														href={wa}
														target="_blank"
														rel="noreferrer"
														className="p-1.5 border border-emerald-200 rounded-md text-emerald-700 hover:bg-emerald-50"
														aria-label={`WhatsApp ${l.name}`}
														title="WhatsApp"
													>
														<MessageCircle size={14} />
													</a>
												)}
											</div>
										</td>
										<td className="p-3.5 text-right whitespace-nowrap">
											<button
												type="button"
												onClick={() => setSelectedId(l.id)}
												className="text-xs font-semibold px-3 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
											>
												View / Assign
											</button>
										</td>
									</tr>
								);
							})
						)}
					</tbody>
				</table>
			</div>

			{createOpen && (
				<CreateLeadModal
					categories={categories}
					contractors={contractors}
					onClose={() => setCreateOpen(false)}
					onCreate={handleCreate}
				/>
			)}

			{selected && (
				<EditLeadModal
					key={`${selected.id}-${selected.updatedAt || ''}`}
					lead={selected}
					contractors={contractors}
					onClose={() => setSelectedId(null)}
					onSave={handleUpdate}
					onRequestDelete={(lead) => setDeleteTarget(lead)}
				/>
			)}

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				title="Delete customer lead"
				description={`Permanently delete the lead from "${deleteTarget?.name || ''}"? This cannot be undone.`}
				confirmLabel="Delete lead"
				busy={deleting}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={() => void confirmDelete()}
			/>
		</div>
	);
}

function CreateMarketingLeadModal({
	onClose,
	onCreate,
}: {
	onClose: () => void;
	onCreate: (payload: Record<string, unknown>) => Promise<void>;
}) {
	const [business, setBusiness] = useState('');
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [phone, setPhone] = useState('');
	const [location, setLocation] = useState('');
	const [service, setService] = useState(MARKETING_SERVICES[0]?.title || 'Local SEO');
	const [budget, setBudget] = useState(MARKETING_BUDGET_TIERS[1] || '');
	const [followUpDate, setFollowUpDate] = useState('');
	const [message, setMessage] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setError('');
		if (!name.trim()) {
			setError('Contact name is required.');
			return;
		}
		if (!message.trim()) {
			setError('Goals and requirements are required.');
			return;
		}
		setBusy(true);
		try {
			await onCreate({
				business: business.trim(),
				name: name.trim(),
				email: email.trim(),
				phone: phone.trim(),
				location: location.trim(),
				service,
				budget,
				follow_up_date: followUpDate,
				message: message.trim(),
				status: 'New',
			});
			onClose();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unable to create marketing inquiry.');
		} finally {
			setBusy(false);
		}
	}

	return (
		<Modal title="Add marketing inquiry" onClose={onClose}>
			<form className="space-y-4" onSubmit={handleSubmit} noValidate>
				<FormErrorBanner message={error} />

				<FormSection title="Business & contact">
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<Field label="Business name" htmlFor="ml-business">
							<AdminInput
								id="ml-business"
								value={business}
								onChange={(e) => setBusiness(e.target.value)}
								placeholder="Summit Roofing Co."
							/>
						</Field>
						<Field label="Contact name" htmlFor="ml-name" required>
							<AdminInput id="ml-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" required />
						</Field>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
						<Field label="Phone" htmlFor="ml-phone">
							<AdminInput id="ml-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
						</Field>
						<Field label="Email" htmlFor="ml-email">
							<AdminInput id="ml-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex@summit.com" />
						</Field>
						<Field label="City" htmlFor="ml-loc">
							<AdminInput id="ml-loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Dallas, TX" />
						</Field>
					</div>
				</FormSection>

				<FormSection title="Campaign scope">
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
						<Field label="Service" htmlFor="ml-service">
							<AdminSelect id="ml-service" value={service} onChange={(e) => setService(e.target.value)}>
								{MARKETING_SERVICES.map((svc) => (
									<option key={svc.id} value={svc.title}>
										{svc.title}
									</option>
								))}
							</AdminSelect>
						</Field>
						<Field label="Monthly budget (₹)" htmlFor="ml-budget">
							<AdminSelect id="ml-budget" value={budget} onChange={(e) => setBudget(e.target.value)}>
								{MARKETING_BUDGET_TIERS.map((tier) => (
									<option key={tier} value={tier}>
										{tier}
									</option>
								))}
							</AdminSelect>
						</Field>
						<Field label="Follow-up date" htmlFor="ml-date">
							<AdminInput id="ml-date" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
						</Field>
					</div>

					<Field label="Goals & requirements" htmlFor="ml-msg" required>
						<AdminTextarea
							id="ml-msg"
							rows={3}
							value={message}
							onChange={(e) => setMessage(e.target.value)}
							placeholder="Target locations, channels, or monthly lead goals"
							required
						/>
					</Field>
				</FormSection>

				<div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
					<AdminButton type="button" variant="secondary" onClick={onClose} disabled={busy}>
						Cancel
					</AdminButton>
					<AdminButton type="submit" variant="primary" loading={busy}>
						Create inquiry
					</AdminButton>
				</div>
			</form>
		</Modal>
	);
}

function EditMarketingLeadModal({
	item,
	onClose,
	onSave,
	onRequestDelete,
}: {
	item: DbRecord;
	onClose: () => void;
	onSave: (id: string, payload: Record<string, unknown>) => Promise<void>;
	onRequestDelete: (item: DbRecord) => void;
}) {
	const [status, setStatus] = useState(String(item.status || 'New'));
	const [followUpDate, setFollowUpDate] = useState(String(item.follow_up_date || ''));
	const [notes, setNotes] = useState(String(item.notes || ''));
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setError('');
		setBusy(true);
		try {
			await onSave(item.id, {
				status,
				follow_up_date: followUpDate,
				notes: notes.trim(),
			});
			onClose();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unable to update marketing lead.');
		} finally {
			setBusy(false);
		}
	}

	return (
		<Modal title={`Marketing lead: ${item.business || item.name}`} onClose={onClose}>
			<div className="space-y-4">
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 border border-slate-200/75 rounded-xl text-sm">
					<div>
						<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Contact</div>
						<div className="font-medium text-slate-900 mt-0.5">
							{item.name} · {item.phone || item.email || '—'}
						</div>
					</div>
					<div>
						<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Location</div>
						<div className="font-medium text-slate-900 mt-0.5">{item.location || '—'}</div>
					</div>
					<div>
						<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Requested service</div>
						<div className="font-medium text-slate-900 mt-0.5">{item.service || '—'}</div>
					</div>
					<div>
						<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Budget</div>
						<div className="font-medium text-slate-900 mt-0.5 tabular-nums">{item.budget || '—'}</div>
					</div>
				</div>

				{item.message && (
					<div>
						<div className="text-xs font-semibold text-slate-500 mb-1.5">Goals &amp; requirements</div>
						<div className="p-3.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
							{item.message}
						</div>
					</div>
				)}

				<form className="space-y-4" onSubmit={handleSubmit}>
					<FormErrorBanner message={error} />

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<Field label="Status" htmlFor="edit-ml-status">
							<AdminSelect id="edit-ml-status" value={status} onChange={(e) => setStatus(e.target.value)}>
								{MARKETING_STATUSES.map((s) => (
									<option key={s} value={s}>
										{s}
									</option>
								))}
							</AdminSelect>
						</Field>
						<Field label="Follow-up date" htmlFor="edit-ml-date">
							<AdminInput id="edit-ml-date" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
						</Field>
					</div>

					<Field label="Internal notes" htmlFor="edit-ml-notes">
						<AdminTextarea
							id="edit-ml-notes"
							rows={3}
							value={notes}
							onChange={(e) => setNotes(e.target.value)}
							placeholder="Proposal notes, call recap..."
						/>
					</Field>

					<div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
						<button
							type="button"
							onClick={() => onRequestDelete(item)}
							className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 px-3 py-2 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors"
						>
							<Trash2 size={14} aria-hidden="true" />
							<span>Delete inquiry</span>
						</button>
						<div className="flex items-center gap-2">
							<AdminButton type="button" variant="secondary" onClick={onClose} disabled={busy}>
								Close
							</AdminButton>
							<AdminButton type="submit" variant="primary" loading={busy}>
								Save updates
							</AdminButton>
						</div>
					</div>
				</form>
			</div>
		</Modal>
	);
}

export function MarketingLeadsManager({
	records,
	notify,
}: {
	records: ReturnType<typeof usePocketbaseRecords>;
	notify: (t: 'success' | 'error', m: string) => void;
}) {
	const [statusFilter, setStatusFilter] = useState('');
	const [search, setSearch] = useState('');
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [createOpen, setCreateOpen] = useState(false);
	const [deleteTarget, setDeleteTarget] = useState<DbRecord | null>(null);
	const [deleting, setDeleting] = useState(false);

	const selected = selectedId ? records.records.find((m) => m.id === selectedId) || null : null;

	const counts = {
		all: records.records.length,
		...Object.fromEntries(
			MARKETING_STATUSES.map((s) => [s, records.records.filter((m) => (m.status || 'New') === s).length]),
		),
	} as Record<string, number>;

	const filtered = records.records.filter((m) => {
		const status = m.status || 'New';
		if (statusFilter && status !== statusFilter) return false;
		const q = search.trim().toLowerCase();
		if (!q) return true;
		return (
			String(m.business || '').toLowerCase().includes(q) ||
			String(m.name || '').toLowerCase().includes(q) ||
			String(m.service || '').toLowerCase().includes(q) ||
			String(m.location || '').toLowerCase().includes(q)
		);
	});

	async function handleCreate(payload: Record<string, unknown>) {
		await records.create(payload);
		notify('success', 'Marketing inquiry added.');
	}

	async function handleSave(id: string, payload: Record<string, unknown>) {
		await records.update(id, payload);
		notify('success', 'Marketing inquiry updated.');
	}

	async function quickStatus(item: DbRecord, nextStatus: string) {
		try {
			await records.update(item.id, { status: nextStatus });
			notify('success', `Marked ${item.business || item.name} as ${nextStatus}.`);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to update status.');
		}
	}

	async function confirmDelete() {
		if (!deleteTarget) return;
		setDeleting(true);
		try {
			await records.remove(deleteTarget.id);
			if (selectedId === deleteTarget.id) setSelectedId(null);
			notify('success', 'Marketing inquiry deleted.');
			setDeleteTarget(null);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to delete marketing inquiry.');
		} finally {
			setDeleting(false);
		}
	}

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="relative flex-1 min-w-[240px] max-w-md">
					<Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
					<input
						type="search"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search business, contact, service, or city..."
						aria-label="Search marketing leads"
						className="w-full h-9 pl-9 pr-3 bg-white border border-slate-200 rounded-lg text-sm focus:border-[#0a58ca] focus:ring-2 focus:ring-[#0a58ca]/15 outline-none transition-colors"
					/>
				</div>

				<div className="flex flex-wrap items-center gap-2.5">
					<div
						className="inline-flex flex-wrap items-center gap-1 bg-white border border-slate-200/80 rounded-lg p-1"
						role="group"
						aria-label="Filter by status"
					>
						<button
							type="button"
							onClick={() => setStatusFilter('')}
							className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
								statusFilter === ''
									? 'bg-[#ebf3ff] text-[#0a58ca]'
									: 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
							}`}
						>
							<span>All</span>
							<span className="tabular-nums text-[11px] opacity-80">{counts.all}</span>
						</button>
						{MARKETING_STATUSES.map((s) => {
							const active = statusFilter === s;
							return (
								<button
									key={s}
									type="button"
									onClick={() => setStatusFilter(s)}
									className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
										active
											? 'bg-[#ebf3ff] text-[#0a58ca]'
											: 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
									}`}
								>
									<span>{s}</span>
									<span className="tabular-nums text-[11px] opacity-80">{counts[s] ?? 0}</span>
								</button>
							);
						})}
					</div>

					<AdminButton type="button" size="sm" onClick={() => setCreateOpen(true)}>
						<Plus size={14} aria-hidden="true" />
						<span>Add inquiry</span>
					</AdminButton>
				</div>
			</div>

			<div className="bg-white border border-slate-200/80 rounded-xl overflow-x-auto">
				<table className="w-full text-left text-sm">
					<thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
						<tr>
							<th className="p-3.5">Business / contact</th>
							<th className="p-3.5">Service &amp; location</th>
							<th className="p-3.5">Budget</th>
							<th className="p-3.5">Follow-up</th>
							<th className="p-3.5">Status</th>
							<th className="p-3.5 text-right">Manage</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						{filtered.length === 0 ? (
							<tr>
								<td colSpan={6} className="p-10 text-center text-slate-500">
									No marketing inquiries match your current filter.
								</td>
							</tr>
						) : (
							filtered.map((m) => {
								const tel = getTelUrl(m.phone);
								const wa = getWhatsAppUrl(
									m.phone,
									`Hello ${m.name}, following up on your Growthoton marketing inquiry.`,
								);
								return (
									<tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
										<td className="p-3.5">
											<div className="font-semibold text-slate-900">{m.business || m.name}</div>
											<div className="flex items-center gap-1.5 mt-0.5">
												<span className="text-xs text-slate-500">{m.name}</span>
												{tel && (
													<a
														href={tel}
														className="p-1 border border-slate-200 rounded text-slate-500 hover:text-slate-900"
														aria-label={`Call ${m.name}`}
														title="Call"
													>
														<Phone size={11} />
													</a>
												)}
												{wa && (
													<a
														href={wa}
														target="_blank"
														rel="noreferrer"
														className="p-1 border border-emerald-200 rounded text-emerald-700 hover:bg-emerald-50"
														aria-label={`WhatsApp ${m.name}`}
														title="WhatsApp"
													>
														<MessageCircle size={11} />
													</a>
												)}
											</div>
										</td>
										<td className="p-3.5 text-slate-600">
											<div>{m.service || 'Consultation'}</div>
											<div className="text-xs text-slate-400">{m.location || '—'}</div>
										</td>
										<td className="p-3.5 text-slate-600 tabular-nums">{m.budget || '—'}</td>
										<td className="p-3.5 text-slate-600 tabular-nums">{m.follow_up_date || '—'}</td>
										<td className="p-3.5">
											<select
												value={m.status || 'New'}
												aria-label={`Status for ${m.business || m.name}`}
												onChange={(e) => void quickStatus(m, e.target.value)}
												className="text-xs font-semibold border border-slate-200 rounded-md px-2 py-1 bg-white text-slate-700 focus:border-[#0a58ca] outline-none"
											>
												{MARKETING_STATUSES.map((s) => (
													<option key={s} value={s}>
														{s}
													</option>
												))}
											</select>
										</td>
										<td className="p-3.5 text-right whitespace-nowrap">
											<button
												type="button"
												onClick={() => setSelectedId(m.id)}
												className="text-xs font-semibold px-3 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
											>
												Manage
											</button>
										</td>
									</tr>
								);
							})
						)}
					</tbody>
				</table>
			</div>

			{createOpen && (
				<CreateMarketingLeadModal onClose={() => setCreateOpen(false)} onCreate={handleCreate} />
			)}

			{selected && (
				<EditMarketingLeadModal
					key={`${selected.id}-${selected.updatedAt || ''}`}
					item={selected}
					onClose={() => setSelectedId(null)}
					onSave={handleSave}
					onRequestDelete={(item) => setDeleteTarget(item)}
				/>
			)}

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				title="Delete marketing inquiry"
				description={`Permanently delete the inquiry from "${deleteTarget?.business || deleteTarget?.name || ''}"? This cannot be undone.`}
				confirmLabel="Delete inquiry"
				busy={deleting}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={() => void confirmDelete()}
			/>
		</div>
	);
}

export function RegistrationsManager({
	records,
	onConvertToContractor,
	notify,
}: {
	records: ReturnType<typeof usePocketbaseRecords>;
	onConvertToContractor: (r: DbRecord) => Promise<void>;
	notify: (t: 'success' | 'error', m: string) => void;
}) {
	const [statusFilter, setStatusFilter] = useState<string>('');
	const [search, setSearch] = useState('');
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [convertingId, setConvertingId] = useState<string | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<DbRecord | null>(null);
	const [deleting, setDeleting] = useState(false);

	const selected = selectedId ? records.records.find((r) => r.id === selectedId) || null : null;

	const counts = {
		all: records.records.length,
		New: records.records.filter((r) => (r.status || 'New') === 'New').length,
		Reviewed: records.records.filter((r) => r.status === 'Reviewed').length,
		Approved: records.records.filter((r) => r.status === 'Approved').length,
	};

	const filtered = records.records.filter((r) => {
		const status = r.status || 'New';
		if (statusFilter && status !== statusFilter) return false;
		const q = search.trim().toLowerCase();
		if (!q) return true;
		return (
			String(r.name || '').toLowerCase().includes(q) ||
			String(r.category || '').toLowerCase().includes(q) ||
			String(r.location || '').toLowerCase().includes(q) ||
			String(r.email || '').toLowerCase().includes(q)
		);
	});

	async function handleConvert(r: DbRecord) {
		setConvertingId(r.id);
		try {
			await onConvertToContractor(r);
			setSelectedId(null);
		} finally {
			setConvertingId(null);
		}
	}

	async function updateStatus(r: DbRecord, nextStatus: string) {
		try {
			await records.update(r.id, { status: nextStatus });
			notify('success', `Marked ${r.name} as ${nextStatus}.`);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to update status.');
		}
	}

	async function confirmDelete() {
		if (!deleteTarget) return;
		setDeleting(true);
		try {
			await records.remove(deleteTarget.id);
			if (selectedId === deleteTarget.id) setSelectedId(null);
			notify('success', 'Application deleted.');
			setDeleteTarget(null);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to delete application.');
		} finally {
			setDeleting(false);
		}
	}

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="relative flex-1 min-w-[240px] max-w-md">
					<Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
					<input
						type="search"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search business, trade, city, or email..."
						aria-label="Search registrations"
						className="w-full h-9 pl-9 pr-3 bg-white border border-slate-200 rounded-lg text-sm focus:border-[#0a58ca] focus:ring-2 focus:ring-[#0a58ca]/15 outline-none transition-colors"
					/>
				</div>

				<div
					className="inline-flex items-center gap-1 bg-white border border-slate-200/80 rounded-lg p-1"
					role="group"
					aria-label="Filter by status"
				>
					{[
						{ key: '', label: 'All', count: counts.all },
						{ key: 'New', label: 'New', count: counts.New },
						{ key: 'Reviewed', label: 'Reviewed', count: counts.Reviewed },
						{ key: 'Approved', label: 'Approved', count: counts.Approved },
					].map((tab) => {
						const active = statusFilter === tab.key;
						return (
							<button
								key={tab.label}
								type="button"
								onClick={() => setStatusFilter(tab.key)}
								className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
									active ? 'bg-[#ebf3ff] text-[#0a58ca]' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
								}`}
							>
								<span>{tab.label}</span>
								<span className="tabular-nums text-[11px] opacity-80">{tab.count}</span>
							</button>
						);
					})}
				</div>
			</div>

			<div className="bg-white border border-slate-200/80 rounded-xl overflow-x-auto">
				<table className="w-full text-left text-sm">
					<thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
						<tr>
							<th className="p-3.5">Business</th>
							<th className="p-3.5">Category &amp; location</th>
							<th className="p-3.5">Contact</th>
							<th className="p-3.5">Status</th>
							<th className="p-3.5 text-right">Actions</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						{filtered.length === 0 ? (
							<tr>
								<td colSpan={5} className="p-10 text-center text-slate-500">
									No business applications match your current filter.
								</td>
							</tr>
						) : (
							filtered.map((r) => {
								const tel = getTelUrl(r.phone);
								const wa = getWhatsAppUrl(r.phone, `Hello ${r.name}, regarding your Growthoton business application.`);
								const isApproved = r.status === 'Approved';
								const createdDate = r.createdAt || r.created;
								return (
									<tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
										<td className="p-3.5">
											<div className="font-semibold text-slate-900">{r.name}</div>
											{createdDate && (
												<div className="text-[11px] text-slate-400 tabular-nums">
													{new Date(createdDate).toLocaleDateString()}
												</div>
											)}
										</td>
										<td className="p-3.5 text-slate-600">
											<div>{r.category || 'General'}</div>
											<div className="text-xs text-slate-400">{r.location || '—'}</div>
										</td>
										<td className="p-3.5">
											<div className="text-xs text-slate-700">{r.email}</div>
											<div className="flex items-center gap-1.5 mt-1">
												{r.phone && <span className="text-xs text-slate-500 tabular-nums">{r.phone}</span>}
												{tel && (
													<a
														href={tel}
														className="p-1 border border-slate-200 rounded text-slate-500 hover:text-slate-900"
														aria-label={`Call ${r.name}`}
														title="Call"
													>
														<Phone size={12} />
													</a>
												)}
												{wa && (
													<a
														href={wa}
														target="_blank"
														rel="noreferrer"
														className="p-1 border border-emerald-200 rounded text-emerald-700 hover:bg-emerald-50"
														aria-label={`WhatsApp ${r.name}`}
														title="WhatsApp"
													>
														<MessageCircle size={12} />
													</a>
												)}
											</div>
										</td>
										<td className="p-3.5">
											<select
												value={r.status || 'New'}
												aria-label={`Registration status for ${r.name}`}
												onChange={(e) => void updateStatus(r, e.target.value)}
												className="text-xs font-semibold border border-slate-200 rounded-md px-2 py-1 bg-white text-slate-700 focus:border-[#0a58ca] outline-none"
											>
												{REGISTRATION_STATUSES.map((s) => (
													<option key={s} value={s}>
														{s}
													</option>
												))}
											</select>
										</td>
										<td className="p-3.5 text-right whitespace-nowrap">
											<div className="inline-flex items-center gap-1.5">
												<button
													type="button"
													onClick={() => setSelectedId(r.id)}
													className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 px-2.5 py-1.5 rounded-md transition-colors"
												>
													<Eye size={13} aria-hidden="true" />
													<span>Review</span>
												</button>
												<button
													type="button"
													disabled={isApproved || convertingId === r.id}
													onClick={() => void handleConvert(r)}
													className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-md border transition-colors ${
														isApproved
															? 'bg-emerald-50 text-emerald-700 border-emerald-200 cursor-default'
															: 'text-[#0a58ca] border-blue-200 bg-[#ebf3ff] hover:bg-blue-100'
													}`}
												>
													<CheckCircle2 size={13} aria-hidden="true" />
													<span>
														{convertingId === r.id ? 'Creating...' : isApproved ? 'Draft created' : 'Create draft'}
													</span>
												</button>
											</div>
										</td>
									</tr>
								);
							})
						)}
					</tbody>
				</table>
			</div>

			{selected && (
				<Modal title={`Application: ${selected.name}`} onClose={() => setSelectedId(null)}>
					<div className="space-y-4">
						<div className="flex items-center justify-between gap-3">
							<StatusPill status={selected.status} />
							<div className="flex items-center gap-2">
								<label htmlFor="reg-modal-status" className="text-xs font-medium text-slate-500">
									Status
								</label>
								<AdminSelect
									id="reg-modal-status"
									value={selected.status || 'New'}
									onChange={(e) => void updateStatus(selected, e.target.value)}
									className="!w-auto !h-8 text-xs"
								>
									{REGISTRATION_STATUSES.map((s) => (
										<option key={s} value={s}>
											{s}
										</option>
									))}
								</AdminSelect>
							</div>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 border border-slate-200/75 rounded-xl text-sm">
							<div>
								<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Category</div>
								<div className="font-medium text-slate-900 mt-0.5">{selected.category || '—'}</div>
							</div>
							<div>
								<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Location</div>
								<div className="font-medium text-slate-900 mt-0.5">{selected.location || '—'}</div>
							</div>
							<div>
								<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Email</div>
								<div className="font-medium text-slate-900 mt-0.5">{selected.email || '—'}</div>
							</div>
							<div>
								<div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Phone / WhatsApp</div>
								<div className="font-medium text-slate-900 mt-0.5 tabular-nums">{selected.phone || '—'}</div>
							</div>
						</div>

						<div>
							<div className="text-xs font-semibold text-slate-500 mb-1.5">Services &amp; experience</div>
							<div className="p-3.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
								{selected.message || 'No description provided.'}
							</div>
						</div>

						<div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
							<button
								type="button"
								onClick={() => setDeleteTarget(selected)}
								className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 px-3 py-2 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors"
							>
								<Trash2 size={14} aria-hidden="true" />
								<span>Delete application</span>
							</button>

							<div className="flex items-center gap-2">
								<AdminButton type="button" variant="secondary" onClick={() => setSelectedId(null)}>
									Close
								</AdminButton>
								{selected.status !== 'Approved' && (
									<AdminButton
										type="button"
										variant="primary"
										loading={convertingId === selected.id}
										onClick={() => void handleConvert(selected)}
									>
										Approve &amp; create draft
									</AdminButton>
								)}
							</div>
						</div>
					</div>
				</Modal>
			)}

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				title="Delete application"
				description={`Permanently delete the business application from "${deleteTarget?.name || ''}"? This cannot be undone.`}
				confirmLabel="Delete application"
				busy={deleting}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={() => void confirmDelete()}
			/>
		</div>
	);
}
