'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, MapPin, MessageCircle, Phone, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import type { DbRecord, usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import {
	LEAD_STATUSES,
	MARKETING_BUDGET_TIERS,
	MARKETING_SERVICES,
	MARKETING_STATUSES,
	REGISTRATION_STATUSES,
	getMediaUrl,
	getTelUrl,
	getWhatsAppUrl,
} from '@/lib/marketplace-meta';
import {
	REQUIREMENT_FORMS_CONTENT_KEY,
	matchContractorsForLead,
	parseRequirementFormsConfig,
	type LeadAnswerItem,
	type RequirementFormsConfig,
} from '@/lib/requirement-forms';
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
	formConfig,
	onClose,
	onSave,
	onRequestDelete,
}: {
	lead: DbRecord;
	contractors: DbRecord[];
	formConfig?: RequirementFormsConfig;
	onClose: () => void;
	onSave: (id: string, payload: Record<string, unknown>) => Promise<void>;
	onRequestDelete: (lead: DbRecord) => void;
}) {
	const [status, setStatus] = useState(String(lead.status || 'New'));
	const [contractor, setContractor] = useState(String(lead.contractor || ''));
	const [notes, setNotes] = useState(String(lead.notes || ''));
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	const matchedContractors = matchContractorsForLead(
		{
			category: lead.category,
			pincode: lead.pincode,
			city: lead.city,
			locality: lead.locality,
			location: lead.location,
		},
		contractors,
		formConfig,
	);
	const topMatches = matchedContractors.filter((m) => m.score > 0).slice(0, 5);

	const answers: LeadAnswerItem[] = Array.isArray(lead.answers)
		? lead.answers.filter(
				(a): a is LeadAnswerItem =>
					Boolean(a && typeof a.question === 'string' && typeof a.answer === 'string'),
			)
		: [];

	const photos: string[] = Array.isArray(lead.photos)
		? lead.photos.filter((p): p is string => typeof p === 'string' && Boolean(p))
		: [];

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

	const createdDate = lead.createdAt || lead.created;
	const tel = getTelUrl(lead.phone);
	const wa = getWhatsAppUrl(
		lead.phone,
		`Hello ${lead.name}, following up on your Growthoton request (${lead.lead_code || lead.id}).`,
	);

	return (
		<Modal title={`Lead: ${lead.name}${lead.lead_code ? ` · ${lead.lead_code}` : ''}`} onClose={onClose} maxWidth="max-w-2xl">
			<div className="space-y-4">
				<div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-[#F7F5F3] border border-[#E4E4E7] rounded-lg text-sm">
					<div>
						<div className="text-[11px] font-medium text-[#71717A]">Mobile number</div>
						<div className="font-mono text-[13px] text-[#18181B] mt-0.5 tabular-nums flex items-center gap-2">
							<span>{lead.phone || '—'}</span>
							{tel && (
								<a href={tel} className="text-xs underline text-[#456818]">
									Call
								</a>
							)}
							{wa && (
								<a href={wa} target="_blank" rel="noreferrer" className="text-xs underline text-[#456818]">
									WhatsApp
								</a>
							)}
						</div>
					</div>
					<div>
						<div className="text-[11px] font-medium text-[#71717A]">Work category</div>
						<div className="font-medium text-[#18181B] mt-0.5">{lead.category || '—'}</div>
					</div>
					<div>
						<div className="text-[11px] font-medium text-[#71717A]">PIN code &amp; location</div>
						<div className="font-medium text-[#18181B] mt-0.5">
							{lead.pincode ? `${lead.pincode} · ` : ''}
							{lead.locality || lead.city || lead.location || '—'}
							{lead.city && lead.locality ? `, ${lead.city}` : ''}
						</div>
					</div>
					{lead.email && (
						<div>
							<div className="text-[11px] font-medium text-[#71717A]">Email</div>
							<div className="font-medium text-[#18181B] mt-0.5">{lead.email}</div>
						</div>
					)}
					{createdDate && (
						<div>
							<div className="text-[11px] font-medium text-[#71717A]">Submitted</div>
							<div className="font-mono text-[12px] text-[#52525B] mt-0.5 tabular-nums">
								{new Date(createdDate).toLocaleString()}
							</div>
						</div>
					)}
				</div>

				{/* Structured Project Answers */}
				{answers.length > 0 ? (
					<div>
						<div className="text-xs font-medium text-[#52525B] mb-2">Project answers</div>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
							{answers.map((a, idx) => (
								<div key={a.questionId || idx} className="p-2.5 bg-white border border-[#E4E4E7] rounded-md">
									<div className="text-[11px] text-[#71717A]">{a.question}</div>
									<div className="text-xs font-semibold text-[#18181B] mt-0.5">{a.answer}</div>
								</div>
							))}
						</div>
					</div>
				) : null}

				{lead.message && (
					<div>
						<div className="text-xs font-medium text-[#52525B] mb-1.5">
							{answers.length > 0 ? 'Summary & additional notes' : 'Project details'}
						</div>
						<div className="p-3.5 bg-white border border-[#E4E4E7] rounded-lg text-sm text-[#18181B] leading-relaxed whitespace-pre-wrap">
							{lead.message}
						</div>
					</div>
				)}

				{/* Uploaded Project Photos */}
				{photos.length > 0 && (
					<div>
						<div className="text-xs font-medium text-[#52525B] mb-2">Uploaded project photos ({photos.length})</div>
						<div className="flex flex-wrap gap-2">
							{photos.map((photo, idx) => {
								const url = getMediaUrl(photo);
								if (!url) return null;
								return (
									<a
										key={`${photo}-${idx}`}
										href={url}
										target="_blank"
										rel="noreferrer"
										className="block w-20 h-20 rounded-lg overflow-hidden border border-[#E4E4E7] hover:border-[#18181B] transition-colors"
									>
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img src={url} alt={`Lead attachment ${idx + 1}`} className="w-full h-full object-cover" />
									</a>
								);
							})}
						</div>
					</div>
				)}

				{/* Contractor Matching System */}
				<div className="p-4 bg-[#F7F5F3] border border-[#E4E4E7] rounded-lg space-y-2.5">
					<div className="flex items-center justify-between">
						<div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
							<Sparkles size={14} className="text-[#456818]" aria-hidden="true" />
							<span>Recommended matching contractors</span>
						</div>
						<span className="text-[11px] text-[#71717A]">
							Based on category, PIN {lead.pincode || '—'}, area &amp; availability
						</span>
					</div>

					{topMatches.length === 0 ? (
						<p className="text-xs text-[#71717A]">
							No exact category or PIN matches found yet. Use the dropdown below to assign any contractor.
						</p>
					) : (
						<div className="space-y-1.5">
							{topMatches.map((m) => {
								const isSelected = contractor === m.contractor.id;
								return (
									<div
										key={m.contractor.id}
										className={`flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-md border bg-white ${
											isSelected ? 'border-[#456818] bg-[#E7F2D8]/25' : 'border-[#E4E4E7]'
										}`}
									>
										<div className="min-w-0">
											<div className="text-xs font-semibold text-[#18181B] flex items-center gap-2">
												<span>{m.contractor.name}</span>
												<span className="font-normal text-[#71717A]">{m.contractor.location}</span>
											</div>
											<div className="flex flex-wrap gap-1 mt-1">
												{m.reasons.map((r) => (
													<span
														key={r}
														className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
															r.includes('paused') || r === 'Unpublished'
																? 'bg-[#FFDAD6] text-[#93000A]'
																: 'bg-[#E7F2D8] text-[#263D09]'
														}`}
													>
														{r}
													</span>
												))}
											</div>
										</div>
										<button
											type="button"
											onClick={() => handleContractorChange(m.contractor.id)}
											className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
												isSelected
													? 'bg-[#456818] text-white'
													: 'bg-[#18181B] text-white hover:bg-[#27272A]'
											}`}
										>
											{isSelected ? 'Selected' : 'Assign'}
										</button>
									</div>
								);
							})}
						</div>
					)}
				</div>

				<form className="space-y-4" onSubmit={handleSubmit}>
					<FormErrorBanner message={error} />

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<Field label="Request status" htmlFor="edit-lead-status">
							<AdminSelect id="edit-lead-status" value={status} onChange={(e) => setStatus(e.target.value)}>
								{LEAD_STATUSES.map((s) => (
									<option key={s} value={s}>
										{s}
									</option>
								))}
							</AdminSelect>
						</Field>
						<Field label="Assign specialist" htmlFor="edit-lead-contractor">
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

					<div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E4E4E7]">
						<button
							type="button"
							onClick={() => onRequestDelete(lead)}
							className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93000A] px-3 py-2 border border-[#FFDAD6] bg-[#FFDAD6]/40 rounded-md hover:bg-[#FFDAD6] active:scale-[0.97] transition-all duration-150"
						>
							<Trash2 size={14} aria-hidden="true" />
							<span>Delete request</span>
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
	contentRecords = [],
	notify,
}: {
	records: ReturnType<typeof usePocketbaseRecords>;
	contractors: DbRecord[];
	categories?: DbRecord[];
	contentRecords?: DbRecord[];
	notify: (t: 'success' | 'error', m: string) => void;
}) {
	const [statusFilter, setStatusFilter] = useState('');
	const [categoryFilter, setCategoryFilter] = useState('');
	const [pincodeFilter, setPincodeFilter] = useState('');
	const [search, setSearch] = useState('');
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [createOpen, setCreateOpen] = useState(false);
	const [deleteTarget, setDeleteTarget] = useState<DbRecord | null>(null);
	const [deleting, setDeleting] = useState(false);

	const formConfigRec = contentRecords.find((r) => r.key === REQUIREMENT_FORMS_CONTENT_KEY);
	const formConfig = parseRequirementFormsConfig(formConfigRec?.body ? String(formConfigRec.body) : null);

	const selected = selectedId ? records.records.find((l) => l.id === selectedId) || null : null;

	const uniqueCategories = Array.from(
		new Set([
			...formConfig.categories.map((c) => c.name),
			...records.records.map((l) => String(l.category || '').trim()).filter(Boolean),
		]),
	);

	const counts = {
		all: records.records.length,
		...Object.fromEntries(
			LEAD_STATUSES.map((s) => [s, records.records.filter((l) => (l.status || 'New') === s).length]),
		),
	} as Record<string, number>;

	const filtered = records.records.filter((l) => {
		const status = l.status || 'New';
		if (statusFilter && status !== statusFilter) return false;
		if (categoryFilter && String(l.category || '').toLowerCase() !== categoryFilter.toLowerCase()) return false;
		const pinQ = pincodeFilter.trim();
		if (pinQ && !String(l.pincode || '').includes(pinQ) && !String(l.location || '').includes(pinQ)) return false;

		const q = search.trim().toLowerCase();
		if (!q) return true;
		return (
			String(l.name || '').toLowerCase().includes(q) ||
			String(l.lead_code || '').toLowerCase().includes(q) ||
			String(l.phone || '').toLowerCase().includes(q) ||
			String(l.pincode || '').toLowerCase().includes(q) ||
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
				<div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
					<div className="relative flex-1 min-w-[200px] max-w-xs">
						<Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" aria-hidden="true" />
						<input
							type="search"
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="Search Lead ID, name, phone, city..."
							aria-label="Search customer requests"
							className="w-full h-9 pl-9 pr-3 bg-white border border-[#E4E4E7] rounded-md text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#18181B] outline-none transition-colors duration-150"
						/>
					</div>

					<select
						value={categoryFilter}
						onChange={(e) => setCategoryFilter(e.target.value)}
						aria-label="Filter by work category"
						className="h-9 px-3 bg-white border border-[#E4E4E7] rounded-md text-xs font-medium text-[#18181B] focus:border-[#18181B] outline-none"
					>
						<option value="">All categories</option>
						{uniqueCategories.map((c) => (
							<option key={c} value={c}>
								{c}
							</option>
						))}
					</select>

					<div className="relative w-32">
						<MapPin size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717A]" aria-hidden="true" />
						<input
							type="text"
							inputMode="numeric"
							maxLength={6}
							value={pincodeFilter}
							onChange={(e) => setPincodeFilter(e.target.value.replace(/\D/g, '').slice(0, 6))}
							placeholder="PIN code"
							aria-label="Filter by PIN code"
							className="w-full h-9 pl-7 pr-2.5 bg-white border border-[#E4E4E7] rounded-md font-mono text-xs text-[#18181B] placeholder:text-[#71717A] focus:border-[#18181B] outline-none"
						/>
					</div>
				</div>

				<div className="flex flex-wrap items-center gap-2.5">
					<div
						className="inline-flex flex-wrap items-center gap-1 bg-white border border-[#E4E4E7] rounded-lg p-1"
						role="group"
						aria-label="Filter by request status"
					>
						<button
							type="button"
							onClick={() => setStatusFilter('')}
							className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium active:scale-[0.97] transition-all duration-150 ${
								statusFilter === ''
									? 'bg-[#18181B] text-white'
									: 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F7F5F3]'
							}`}
						>
							<span>All</span>
							<span className="font-mono tabular-nums text-[11px] opacity-80">{counts.all}</span>
						</button>
						{LEAD_STATUSES.map((s) => {
							const active = statusFilter === s;
							return (
								<button
									key={s}
									type="button"
									onClick={() => setStatusFilter(s)}
									className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium active:scale-[0.97] transition-all duration-150 ${
										active
											? 'bg-[#18181B] text-white'
											: 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F7F5F3]'
									}`}
								>
									<span>{s}</span>
									<span className="font-mono tabular-nums text-[11px] opacity-80">{counts[s] ?? 0}</span>
								</button>
							);
						})}
					</div>

					<AdminButton type="button" size="sm" onClick={() => setCreateOpen(true)}>
						<Plus size={14} aria-hidden="true" />
						<span>Add request</span>
					</AdminButton>
				</div>
			</div>

			<div className="bg-white border border-[#E4E4E7] rounded-lg overflow-x-auto">
				<table className="w-full text-left text-sm">
					<thead className="bg-[#F7F5F3] border-b border-[#E4E4E7] text-[12px] font-medium text-[#52525B]">
						<tr>
							<th className="p-3.5 font-medium">Customer</th>
							<th className="p-3.5 font-medium">Service &amp; location</th>
							<th className="p-3.5 font-medium">Assigned specialist</th>
							<th className="p-3.5 font-medium">Status</th>
							<th className="p-3.5 font-medium">Contact</th>
							<th className="p-3.5 font-medium text-right">Manage</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-[#E4E4E7]">
						{filtered.length === 0 ? (
							<tr>
								<td colSpan={6} className="p-10 text-center text-[#52525B]">
									No quote requests match your current filter.
								</td>
							</tr>
						) : (
							filtered.map((l) => {
								const assigned = contractors.find((c) => c.id === l.contractor);
								const tel = getTelUrl(l.phone);
								const wa = getWhatsAppUrl(l.phone, `Hello ${l.name}, following up on your Growthoton request.`);
								const createdDate = l.createdAt || l.created;
								return (
									<tr key={l.id} className="hover:bg-[#F7F5F3]/70 transition-colors duration-150">
										<td className="p-3.5">
											<div className="flex items-center gap-2">
												<span className="font-medium text-[#18181B]">{l.name}</span>
												{l.lead_code && (
													<span className="font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-[#F7F5F3] border border-[#E4E4E7] text-[#52525B]">
														{l.lead_code}
													</span>
												)}
											</div>
											<div className="font-mono text-[11.5px] text-[#71717A] tabular-nums mt-0.5">
												{l.phone || l.email}
												{createdDate ? ` · ${new Date(createdDate).toLocaleDateString()}` : ''}
											</div>
										</td>
										<td className="p-3.5 text-[#52525B]">
											<div className="text-[#18181B]">{l.category || 'General'}</div>
											<div className="text-xs text-[#71717A]">
												{l.pincode ? `PIN ${l.pincode} · ` : ''}
												{l.location || l.city || '—'}
											</div>
										</td>
										<td className="p-3.5">
											{assigned?.name || l.contractor ? (
												<span className="text-[#18181B] font-medium">{assigned?.name || l.contractor}</span>
											) : (
												<span className="text-xs text-[#71717A]">Unassigned</span>
											)}
										</td>
										<td className="p-3.5">
											<select
												value={l.status || 'New'}
												aria-label={`Status for ${l.name}`}
												onChange={(e) => void quickStatus(l, e.target.value)}
												className="text-xs font-medium border border-[#E4E4E7] rounded-md px-2 py-1 bg-white text-[#18181B] focus:border-[#18181B] outline-none"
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
														className="p-1.5 border border-[#E4E4E7] rounded-md text-[#52525B] hover:text-[#18181B] hover:bg-[#F7F5F3] transition-colors duration-150"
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
														className="p-1.5 border border-[#E7F2D8] bg-[#E7F2D8]/60 rounded-md text-[#456818] hover:bg-[#E7F2D8] transition-colors duration-150"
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
												className="text-xs font-medium px-3 py-1.5 border border-[#E4E4E7] bg-white text-[#18181B] rounded-md hover:bg-[#F7F5F3] hover:border-[#71717A] active:scale-[0.97] transition-all duration-150"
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
					formConfig={formConfig}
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

				<div className="flex justify-end gap-2 pt-3 border-t border-[#E4E4E7]">
					<AdminButton type="button" variant="secondary" onClick={onClose} disabled={busy}>
						Cancel
					</AdminButton>
					<AdminButton type="submit" variant="primary" loading={busy}>
						Create request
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
		<Modal title={`Marketing request: ${item.business || item.name}`} onClose={onClose}>
			<div className="space-y-4">
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-[#F7F5F3] border border-[#E4E4E7] rounded-lg text-sm">
					<div>
						<div className="text-[11px] font-medium text-[#71717A]">Contact</div>
						<div className="font-medium text-[#18181B] mt-0.5">
							{item.name} · {item.phone || item.email || '—'}
						</div>
					</div>
					<div>
						<div className="text-[11px] font-medium text-[#71717A]">Location</div>
						<div className="font-medium text-[#18181B] mt-0.5">{item.location || '—'}</div>
					</div>
					<div>
						<div className="text-[11px] font-medium text-[#71717A]">Requested service</div>
						<div className="font-medium text-[#18181B] mt-0.5">{item.service || '—'}</div>
					</div>
					<div>
						<div className="text-[11px] font-medium text-[#71717A]">Budget</div>
						<div className="font-mono text-[13px] text-[#18181B] mt-0.5 tabular-nums">{item.budget || '—'}</div>
					</div>
				</div>

				{item.message && (
					<div>
						<div className="text-xs font-medium text-[#52525B] mb-1.5">Goals &amp; requirements</div>
						<div className="p-3.5 bg-white border border-[#E4E4E7] rounded-lg text-sm text-[#18181B] leading-relaxed whitespace-pre-wrap">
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

					<div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E4E4E7]">
						<button
							type="button"
							onClick={() => onRequestDelete(item)}
							className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93000A] px-3 py-2 border border-[#FFDAD6] bg-[#FFDAD6]/40 rounded-md hover:bg-[#FFDAD6] active:scale-[0.97] transition-all duration-150"
						>
							<Trash2 size={14} aria-hidden="true" />
							<span>Delete request</span>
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
					<Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" aria-hidden="true" />
					<input
						type="search"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search practice, contact, service, or city..."
						aria-label="Search marketing requests"
						className="w-full h-9 pl-9 pr-3 bg-white border border-[#E4E4E7] rounded-md text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#18181B] outline-none transition-colors duration-150"
					/>
				</div>

				<div className="flex flex-wrap items-center gap-2.5">
					<div
						className="inline-flex flex-wrap items-center gap-1 bg-white border border-[#E4E4E7] rounded-lg p-1"
						role="group"
						aria-label="Filter by status"
					>
						<button
							type="button"
							onClick={() => setStatusFilter('')}
							className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium active:scale-[0.97] transition-all duration-150 ${
								statusFilter === ''
									? 'bg-[#18181B] text-white'
									: 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F7F5F3]'
							}`}
						>
							<span>All</span>
							<span className="font-mono tabular-nums text-[11px] opacity-80">{counts.all}</span>
						</button>
						{MARKETING_STATUSES.map((s) => {
							const active = statusFilter === s;
							return (
								<button
									key={s}
									type="button"
									onClick={() => setStatusFilter(s)}
									className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium active:scale-[0.97] transition-all duration-150 ${
										active
											? 'bg-[#18181B] text-white'
											: 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F7F5F3]'
									}`}
								>
									<span>{s}</span>
									<span className="font-mono tabular-nums text-[11px] opacity-80">{counts[s] ?? 0}</span>
								</button>
							);
						})}
					</div>

					<AdminButton type="button" size="sm" onClick={() => setCreateOpen(true)}>
						<Plus size={14} aria-hidden="true" />
						<span>Add request</span>
					</AdminButton>
				</div>
			</div>

			<div className="bg-white border border-[#E4E4E7] rounded-lg overflow-x-auto">
				<table className="w-full text-left text-sm">
					<thead className="bg-[#F7F5F3] border-b border-[#E4E4E7] text-[12px] font-medium text-[#52525B]">
						<tr>
							<th className="p-3.5 font-medium">Practice / contact</th>
							<th className="p-3.5 font-medium">Service &amp; location</th>
							<th className="p-3.5 font-medium">Budget</th>
							<th className="p-3.5 font-medium">Follow-up</th>
							<th className="p-3.5 font-medium">Status</th>
							<th className="p-3.5 font-medium text-right">Manage</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-[#E4E4E7]">
						{filtered.length === 0 ? (
							<tr>
								<td colSpan={6} className="p-10 text-center text-[#52525B]">
									No marketing requests match your current filter.
								</td>
							</tr>
						) : (
							filtered.map((m) => {
								const tel = getTelUrl(m.phone);
								const wa = getWhatsAppUrl(
									m.phone,
									`Hello ${m.name}, following up on your Growthoton marketing request.`,
								);
								return (
									<tr key={m.id} className="hover:bg-[#F7F5F3]/70 transition-colors duration-150">
										<td className="p-3.5">
											<div className="font-medium text-[#18181B]">{m.business || m.name}</div>
											<div className="flex items-center gap-1.5 mt-0.5">
												<span className="text-xs text-[#71717A]">{m.name}</span>
												{tel && (
													<a
														href={tel}
														className="p-1 border border-[#E4E4E7] rounded text-[#52525B] hover:text-[#18181B] hover:bg-[#F7F5F3] transition-colors duration-150"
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
														className="p-1 border border-[#E7F2D8] bg-[#E7F2D8]/60 rounded text-[#456818] hover:bg-[#E7F2D8] transition-colors duration-150"
														aria-label={`WhatsApp ${m.name}`}
														title="WhatsApp"
													>
														<MessageCircle size={11} />
													</a>
												)}
											</div>
										</td>
										<td className="p-3.5 text-[#52525B]">
											<div className="text-[#18181B]">{m.service || 'Consultation'}</div>
											<div className="text-xs text-[#71717A]">{m.location || '—'}</div>
										</td>
										<td className="p-3.5 font-mono text-[13px] text-[#52525B] tabular-nums">
											{m.budget || '—'}
										</td>
										<td className="p-3.5 font-mono text-[13px] text-[#52525B] tabular-nums">
											{m.follow_up_date || '—'}
										</td>
										<td className="p-3.5">
											<select
												value={m.status || 'New'}
												aria-label={`Status for ${m.business || m.name}`}
												onChange={(e) => void quickStatus(m, e.target.value)}
												className="text-xs font-medium border border-[#E4E4E7] rounded-md px-2 py-1 bg-white text-[#18181B] focus:border-[#18181B] outline-none"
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
												className="text-xs font-medium px-3 py-1.5 border border-[#E4E4E7] bg-white text-[#18181B] rounded-md hover:bg-[#F7F5F3] hover:border-[#71717A] active:scale-[0.97] transition-all duration-150"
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
				title="Delete marketing request"
				description={`Permanently delete the request from "${deleteTarget?.business || deleteTarget?.name || ''}"? This cannot be undone.`}
				confirmLabel="Delete request"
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
					<Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" aria-hidden="true" />
					<input
						type="search"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search practice, trade, city, or email..."
						aria-label="Search applications"
						className="w-full h-9 pl-9 pr-3 bg-white border border-[#E4E4E7] rounded-md text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#18181B] outline-none transition-colors duration-150"
					/>
				</div>

				<div
					className="inline-flex items-center gap-1 bg-white border border-[#E4E4E7] rounded-lg p-1"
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
								className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium active:scale-[0.97] transition-all duration-150 ${
									active ? 'bg-[#18181B] text-white' : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F7F5F3]'
								}`}
							>
								<span>{tab.label}</span>
								<span className="font-mono tabular-nums text-[11px] opacity-80">{tab.count}</span>
							</button>
						);
					})}
				</div>
			</div>

			<div className="bg-white border border-[#E4E4E7] rounded-lg overflow-x-auto">
				<table className="w-full text-left text-sm">
					<thead className="bg-[#F7F5F3] border-b border-[#E4E4E7] text-[12px] font-medium text-[#52525B]">
						<tr>
							<th className="p-3.5 font-medium">Practice</th>
							<th className="p-3.5 font-medium">Category &amp; location</th>
							<th className="p-3.5 font-medium">Contact</th>
							<th className="p-3.5 font-medium">Status</th>
							<th className="p-3.5 font-medium text-right">Actions</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-[#E4E4E7]">
						{filtered.length === 0 ? (
							<tr>
								<td colSpan={5} className="p-10 text-center text-[#52525B]">
									No practice applications match your current filter.
								</td>
							</tr>
						) : (
							filtered.map((r) => {
								const tel = getTelUrl(r.phone);
								const wa = getWhatsAppUrl(r.phone, `Hello ${r.name}, regarding your Growthoton practice application.`);
								const isApproved = r.status === 'Approved';
								const createdDate = r.createdAt || r.created;
								return (
									<tr key={r.id} className="hover:bg-[#F7F5F3]/70 transition-colors duration-150">
										<td className="p-3.5">
											<div className="font-medium text-[#18181B]">{r.name}</div>
											{createdDate && (
												<div className="font-mono text-[11px] text-[#71717A] tabular-nums mt-0.5">
													{new Date(createdDate).toLocaleDateString()}
												</div>
											)}
										</td>
										<td className="p-3.5 text-[#52525B]">
											<div className="text-[#18181B]">{r.category || 'General'}</div>
											<div className="text-xs text-[#71717A]">{r.location || '—'}</div>
										</td>
										<td className="p-3.5">
											<div className="text-xs text-[#18181B]">{r.email}</div>
											<div className="flex items-center gap-1.5 mt-1">
												{r.phone && <span className="font-mono text-xs text-[#52525B] tabular-nums">{r.phone}</span>}
												{tel && (
													<a
														href={tel}
														className="p-1 border border-[#E4E4E7] rounded text-[#52525B] hover:text-[#18181B] hover:bg-[#F7F5F3] transition-colors duration-150"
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
														className="p-1 border border-[#E7F2D8] bg-[#E7F2D8]/60 rounded text-[#456818] hover:bg-[#E7F2D8] transition-colors duration-150"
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
												aria-label={`Application status for ${r.name}`}
												onChange={(e) => void updateStatus(r, e.target.value)}
												className="text-xs font-medium border border-[#E4E4E7] rounded-md px-2 py-1 bg-white text-[#18181B] focus:border-[#18181B] outline-none"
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
													className="inline-flex items-center gap-1 text-xs font-medium text-[#18181B] border border-[#E4E4E7] bg-white hover:bg-[#F7F5F3] hover:border-[#71717A] px-2.5 py-1.5 rounded-md active:scale-[0.97] transition-all duration-150"
												>
													<Eye size={13} aria-hidden="true" />
													<span>Review</span>
												</button>
												<button
													type="button"
													disabled={isApproved || convertingId === r.id}
													onClick={() => void handleConvert(r)}
													className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-md border active:scale-[0.97] transition-all duration-150 ${
														isApproved
															? 'bg-[#E7F2D8] text-[#263D09] border-[#E7F2D8] cursor-default'
															: 'bg-[#18181B] text-white border-[#18181B] hover:bg-[#27272A]'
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
								<label htmlFor="reg-modal-status" className="text-xs font-medium text-[#52525B]">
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

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-[#F7F5F3] border border-[#E4E4E7] rounded-lg text-sm">
							<div>
								<div className="text-[11px] font-medium text-[#71717A]">Category</div>
								<div className="font-medium text-[#18181B] mt-0.5">{selected.category || '—'}</div>
							</div>
							<div>
								<div className="text-[11px] font-medium text-[#71717A]">Location</div>
								<div className="font-medium text-[#18181B] mt-0.5">{selected.location || '—'}</div>
							</div>
							<div>
								<div className="text-[11px] font-medium text-[#71717A]">Email</div>
								<div className="font-medium text-[#18181B] mt-0.5">{selected.email || '—'}</div>
							</div>
							<div>
								<div className="text-[11px] font-medium text-[#71717A]">Phone / WhatsApp</div>
								<div className="font-mono text-[13px] text-[#18181B] mt-0.5 tabular-nums">{selected.phone || '—'}</div>
							</div>
						</div>

						<div>
							<div className="text-xs font-medium text-[#52525B] mb-1.5">Services &amp; experience</div>
							<div className="p-3.5 bg-white border border-[#E4E4E7] rounded-lg text-sm text-[#18181B] leading-relaxed whitespace-pre-wrap">
								{selected.message || 'No description provided.'}
							</div>
						</div>

						<div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E4E4E7]">
							<button
								type="button"
								onClick={() => setDeleteTarget(selected)}
								className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93000A] px-3 py-2 border border-[#FFDAD6] bg-[#FFDAD6]/40 rounded-md hover:bg-[#FFDAD6] active:scale-[0.97] transition-all duration-150"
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
				description={`Permanently delete the practice application from "${deleteTarget?.name || ''}"? This cannot be undone.`}
				confirmLabel="Delete application"
				busy={deleting}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={() => void confirmDelete()}
			/>
		</div>
	);
}
