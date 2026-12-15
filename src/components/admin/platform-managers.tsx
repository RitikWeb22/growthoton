'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ExternalLink, Eye, EyeOff, FileText, Plus, RotateCcw, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import type { useAuth } from '@/hooks/use-auth';
import { subscribeMarketplaceRealtime, type usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { DEFAULT_SITE_CONFIG } from '@/lib/marketplace-meta';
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
} from './shared';

interface PageContentDef {
	key: string;
	label: string;
	route: string;
	defaultTitle: string;
	defaultSubtitle: string;
	defaultBody: string;
}

const WEBSITE_PAGES: PageContentDef[] = [
	{
		key: 'home',
		label: 'Homepage',
		route: '/',
		defaultTitle: 'Find the Right Professionals. Grow Your Business.',
		defaultSubtitle: 'Local Services & Business Growth',
		defaultBody:
			'Discover local contractors for your projects or grow your business with digital marketing services.',
	},
	{
		key: 'services',
		label: 'Services page',
		route: '/services',
		defaultTitle: 'Explore Our Services',
		defaultSubtitle: 'Find Services by Category',
		defaultBody: 'Browse local contractors and tradespeople for your home or business.',
	},
	{
		key: 'contractors',
		label: 'Contractors directory',
		route: '/contractors',
		defaultTitle: 'Find Trusted Contractors Near You',
		defaultSubtitle: 'Directory Search',
		defaultBody: 'Search local professionals for home renovation, construction, electrical, and more.',
	},
	{
		key: 'marketing',
		label: 'Digital marketing',
		route: '/marketing',
		defaultTitle: 'Grow Your Business with Smart Marketing',
		defaultSubtitle: 'Complete Digital Marketing Solutions',
		defaultBody:
			'Attract local customers, improve search visibility, and book more projects with targeted digital marketing.',
	},
	{
		key: 'about',
		label: 'About page',
		route: '/about',
		defaultTitle: 'Building a Stronger Local Business Ecosystem',
		defaultSubtitle: 'From a simple idea to a growing platform',
		defaultBody: 'We connect customers with local contractors and help service businesses grow online.',
	},
	{
		key: 'quote',
		label: 'Quote page',
		route: '/quote',
		defaultTitle: 'Request a Project Quote',
		defaultSubtitle: 'Share Your Requirements',
		defaultBody:
			'Tell us what needs to be built, renovated, or repaired. Our team reviews your inquiry and connects you with matching contractors.',
	},
	{
		key: 'register',
		label: 'Register page',
		route: '/register',
		defaultTitle: 'List Your Business on Growthoton',
		defaultSubtitle: 'Register Your Business',
		defaultBody:
			'Apply to join our local contractor directory. Our team reviews each application before publishing your business profile and portfolio.',
	},
	{
		key: 'footer',
		label: 'Footer & tagline',
		route: '/',
		defaultTitle: 'Growthoton',
		defaultSubtitle: 'All rights reserved.',
		defaultBody: 'Local contractor directory and digital marketing for service businesses.',
	},
];

export function ContentManager({
	records,
	notify,
}: {
	records: ReturnType<typeof usePocketbaseRecords>;
	notify: (t: 'success' | 'error', m: string) => void;
}) {
	const [activeKey, setActiveKey] = useState<string>('home');
	const activeDef = WEBSITE_PAGES.find((p) => p.key === activeKey) || WEBSITE_PAGES[0];
	const existing = records.records.find((r) => r.key === activeDef.key);

	const [title, setTitle] = useState(existing?.title ?? activeDef.defaultTitle);
	const [subtitle, setSubtitle] = useState(existing?.subtitle ?? activeDef.defaultSubtitle);
	const [body, setBody] = useState(existing?.body ?? activeDef.defaultBody);
	const [saving, setSaving] = useState(false);
	const [formError, setFormError] = useState('');
	const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
	const [resetting, setResetting] = useState(false);

	// Keep form synced whenever active page changes OR DB/realtime record arrives
	useEffect(() => {
		setTitle(String(existing?.title ?? activeDef.defaultTitle));
		setSubtitle(String(existing?.subtitle ?? activeDef.defaultSubtitle));
		setBody(String(existing?.body ?? activeDef.defaultBody));
		setFormError('');
	}, [
		activeDef.key,
		activeDef.defaultTitle,
		activeDef.defaultSubtitle,
		activeDef.defaultBody,
		existing?.id,
		existing?.title,
		existing?.subtitle,
		existing?.body,
		existing?.updatedAt,
	]);

	const baselineTitle = String(existing?.title ?? activeDef.defaultTitle);
	const baselineSubtitle = String(existing?.subtitle ?? activeDef.defaultSubtitle);
	const baselineBody = String(existing?.body ?? activeDef.defaultBody);
	const isDirty = title !== baselineTitle || subtitle !== baselineSubtitle || body !== baselineBody;

	async function savePage(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setFormError('');
		if (!title.trim()) {
			setFormError('Primary headline is required.');
			return;
		}

		setSaving(true);
		const payload = {
			key: activeDef.key,
			title: title.trim(),
			subtitle: subtitle.trim(),
			body: body.trim(),
		};
		try {
			if (existing) await records.update(existing.id, payload);
			else await records.create(payload);
			notify('success', `${activeDef.label} content saved.`);
		} catch (err) {
			const msg = err instanceof Error ? err.message : `Unable to save ${activeDef.label} content.`;
			setFormError(msg);
			notify('error', msg);
		} finally {
			setSaving(false);
		}
	}

	async function confirmReset() {
		if (!existing) return;
		setResetting(true);
		try {
			await records.remove(existing.id);
			setResetConfirmOpen(false);
			notify('success', `${activeDef.label} reset to default copy.`);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to reset content.');
		} finally {
			setResetting(false);
		}
	}

	return (
		<div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
			{/* Page Selector Rail */}
			<div className="lg:col-span-4 bg-white border border-[#E4E4E7] rounded-lg p-3">
				<div className="px-2.5 py-2 text-[12px] font-medium text-[#52525B]">
					Pages ({WEBSITE_PAGES.length})
				</div>
				<div className="space-y-1">
					{WEBSITE_PAGES.map((page) => {
						const isActive = page.key === activeDef.key;
						const isCustomized = records.records.some((r) => r.key === page.key);
						return (
							<button
								key={page.key}
								type="button"
								onClick={() => setActiveKey(page.key)}
								className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-left text-sm active:scale-[0.99] transition-all duration-150 ${
									isActive
										? 'bg-[#18181B] text-white font-medium'
										: 'text-[#18181B] hover:bg-[#F7F5F3] font-medium'
								}`}
							>
								<span className="flex items-center gap-2.5 min-w-0">
									<FileText size={15} className="shrink-0 opacity-75" aria-hidden="true" />
									<span className="truncate">{page.label}</span>
								</span>
								<span
									className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
										isCustomized
											? 'bg-[#E7F2D8] text-[#263D09]'
											: isActive
												? 'bg-white/15 text-white'
												: 'bg-[#F7F5F3] text-[#71717A]'
									}`}
								>
									{isCustomized ? 'Custom' : 'Default'}
								</span>
							</button>
						);
					})}
				</div>
			</div>

			{/* Page Content Editor */}
			<div className="lg:col-span-8 bg-white border border-[#E4E4E7] rounded-lg p-6">
				<div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E4E4E7]">
					<div>
						<div className="flex items-center gap-2.5">
							<h2 className="font-display text-base font-semibold text-[#18181B]">{activeDef.label}</h2>
							{isDirty && (
								<span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F7F5F3] text-[#18181B] border border-[#E4E4E7]">
									Unsaved
								</span>
							)}
						</div>
						<p className="text-xs text-[#52525B] mt-0.5 m-0">
							Route <code className="text-[#18181B] font-mono">{activeDef.route}</code>
						</p>
					</div>

					<Link
						href={activeDef.route}
						target="_blank"
						className="inline-flex items-center gap-1.5 text-xs font-medium text-[#18181B] border border-[#E4E4E7] px-3 py-1.5 rounded-md hover:bg-[#F7F5F3] hover:border-[#71717A] active:scale-[0.97] transition-all duration-150"
					>
						<span>Preview page</span>
						<ExternalLink size={13} aria-hidden="true" />
					</Link>
				</div>

				<form className="space-y-4" onSubmit={savePage} noValidate>
					<FormErrorBanner message={formError} />

					<Field label="Primary headline" htmlFor="content-title" required>
						<AdminInput
							id="content-title"
							value={title}
							onChange={(e) => setTitle(e.target.value)}
							maxLength={200}
							required
						/>
					</Field>

					<Field label="Secondary label" htmlFor="content-subtitle">
						<AdminInput
							id="content-subtitle"
							value={subtitle}
							onChange={(e) => setSubtitle(e.target.value)}
							maxLength={500}
						/>
					</Field>

					<Field label="Supporting description" htmlFor="content-body">
						<AdminTextarea
							id="content-body"
							rows={4}
							value={body}
							onChange={(e) => setBody(e.target.value)}
							maxLength={10000}
						/>
					</Field>

					<div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E4E4E7]">
						{existing ? (
							<AdminButton
								type="button"
								variant="secondary"
								size="sm"
								onClick={() => setResetConfirmOpen(true)}
							>
								<RotateCcw size={13} aria-hidden="true" />
								<span>Reset to default</span>
							</AdminButton>
						) : (
							<span className="text-xs text-[#71717A]">Using built-in copy</span>
						)}

						<AdminButton type="submit" variant="primary" loading={saving} disabled={!isDirty && Boolean(existing)}>
							{saving ? 'Saving...' : 'Save page copy'}
						</AdminButton>
					</div>
				</form>
			</div>

			<ConfirmDialog
				open={resetConfirmOpen}
				title={`Reset ${activeDef.label}`}
				description={`Revert ${activeDef.label} back to its built-in default copy? Your custom text will be removed.`}
				confirmLabel="Reset to default"
				busy={resetting}
				onCancel={() => setResetConfirmOpen(false)}
				onConfirm={() => void confirmReset()}
			/>
		</div>
	);
}

interface AdminAccount {
	id: string;
	name: string;
	email: string;
	role: string;
	createdAt?: string;
}

function AddAdminModal({
	onClose,
	onCreated,
}: {
	onClose: () => void;
	onCreated: (account: AdminAccount) => void;
}) {
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [role, setRole] = useState<'admin' | 'user'>('admin');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setError('');
		if (name.trim().length < 2) {
			setError('Name must be at least 2 characters.');
			return;
		}
		if (password.length < 8) {
			setError('Password must be at least 8 characters.');
			return;
		}
		setBusy(true);
		try {
			const res = await fetch('/api/auth/users', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'include',
				body: JSON.stringify({ name: name.trim(), email: email.trim(), password, role }),
			});
			const json = (await res.json()) as { item?: AdminAccount; error?: string };
			if (!res.ok || !json.item) {
				throw new Error(json.error || 'Unable to create account.');
			}
			onCreated(json.item);
			onClose();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unable to create account.');
		} finally {
			setBusy(false);
		}
	}

	return (
		<Modal title="Add team account" onClose={onClose} maxWidth="max-w-md">
			<form className="space-y-4" onSubmit={handleSubmit} noValidate>
				<FormErrorBanner message={error} />

				<Field label="Full name" htmlFor="new-admin-name" required>
					<AdminInput
						id="new-admin-name"
						value={name}
						onChange={(e) => setName(e.target.value)}
						placeholder="Priya Nair"
						required
					/>
				</Field>
				<Field label="Email address" htmlFor="new-admin-email" required>
					<AdminInput
						id="new-admin-email"
						type="email"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						placeholder="priya@growthoton.com"
						required
					/>
				</Field>
				<Field label="Temporary password" htmlFor="new-admin-pass" hint="At least 8 characters" required>
					<AdminInput
						id="new-admin-pass"
						type="password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						minLength={8}
						required
					/>
				</Field>
				<Field label="Role" htmlFor="new-admin-role">
					<AdminSelect id="new-admin-role" value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'user')}>
						<option value="admin">Admin</option>
						<option value="user">User</option>
					</AdminSelect>
				</Field>

				<div className="flex justify-end gap-2 pt-3 border-t border-[#E4E4E7]">
					<AdminButton type="button" variant="secondary" onClick={onClose} disabled={busy}>
						Cancel
					</AdminButton>
					<AdminButton type="submit" variant="primary" loading={busy}>
						Create account
					</AdminButton>
				</div>
			</form>
		</Modal>
	);
}

export function AdminSettingsPanel({
	content,
	auth,
	notify,
}: {
	content: ReturnType<typeof usePocketbaseRecords>;
	auth: ReturnType<typeof useAuth>;
	notify: (t: 'success' | 'error', m: string) => void;
}) {
	const settings = content.records.find((r) => r.key === 'settings');

	// Controlled Business Contact & Socials state (fixes async hydration!)
	const [phone, setPhone] = useState(String(settings?.phone || DEFAULT_SITE_CONFIG.phone));
	const [whatsapp, setWhatsapp] = useState(String(settings?.whatsapp || DEFAULT_SITE_CONFIG.whatsapp));
	const [email, setEmail] = useState(String(settings?.email || DEFAULT_SITE_CONFIG.email));
	const [address, setAddress] = useState(String(settings?.address || DEFAULT_SITE_CONFIG.address));
	const [instagram, setInstagram] = useState(String(settings?.instagram || ''));
	const [linkedin, setLinkedin] = useState(String(settings?.linkedin || ''));
	const [twitter, setTwitter] = useState(String(settings?.twitter || ''));
	const [facebook, setFacebook] = useState(String(settings?.facebook || ''));
	const [savingContact, setSavingContact] = useState(false);
	const [contactError, setContactError] = useState('');

	useEffect(() => {
		if (!settings) return;
		setPhone(String(settings.phone ?? DEFAULT_SITE_CONFIG.phone));
		setWhatsapp(String(settings.whatsapp ?? DEFAULT_SITE_CONFIG.whatsapp));
		setEmail(String(settings.email ?? DEFAULT_SITE_CONFIG.email));
		setAddress(String(settings.address ?? DEFAULT_SITE_CONFIG.address));
		setInstagram(String(settings.instagram ?? ''));
		setLinkedin(String(settings.linkedin ?? ''));
		setTwitter(String(settings.twitter ?? ''));
		setFacebook(String(settings.facebook ?? ''));
	}, [
		settings?.id,
		settings?.phone,
		settings?.whatsapp,
		settings?.email,
		settings?.address,
		settings?.instagram,
		settings?.linkedin,
		settings?.twitter,
		settings?.facebook,
		settings?.updatedAt,
	]);

	// Controlled Profile state
	const [profileName, setProfileName] = useState(auth.user?.name || '');
	const [profileEmail, setProfileEmail] = useState(auth.user?.email || '');
	const [savingProfile, setSavingProfile] = useState(false);
	const [profileError, setProfileError] = useState('');

	useEffect(() => {
		if (auth.user) {
			setProfileName(auth.user.name || '');
			setProfileEmail(auth.user.email || '');
		}
	}, [auth.user]);

	// Controlled Password state
	const [oldPassword, setOldPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [showPasswords, setShowPasswords] = useState(false);
	const [updatingPassword, setUpdatingPassword] = useState(false);
	const [passwordError, setPasswordError] = useState('');

	// Team accounts state (real-time synced!)
	const [accounts, setAccounts] = useState<AdminAccount[]>([]);
	const [loadingAccounts, setLoadingAccounts] = useState(true);
	const [addAdminOpen, setAddAdminOpen] = useState(false);
	const [deleteAccount, setDeleteAccount] = useState<AdminAccount | null>(null);
	const [deletingAccount, setDeletingAccount] = useState(false);

	const loadAccounts = useCallback(async () => {
		try {
			const res = await fetch('/api/auth/users', { credentials: 'include', cache: 'no-store' });
			if (res.ok) {
				const data = (await res.json()) as { items: AdminAccount[] };
				setAccounts(data.items || []);
			}
		} finally {
			setLoadingAccounts(false);
		}
	}, []);

	useEffect(() => {
		void loadAccounts();
		return subscribeMarketplaceRealtime((msg) => {
			if (msg.type === 'collection_event' && msg.collection === 'users') {
				void loadAccounts();
			}
		});
	}, [loadAccounts]);

	async function saveContact(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setContactError('');
		setSavingContact(true);
		const payload = {
			key: 'settings',
			title: 'Site Settings',
			phone: phone.trim(),
			whatsapp: whatsapp.trim(),
			email: email.trim(),
			address: address.trim(),
			instagram: instagram.trim(),
			linkedin: linkedin.trim(),
			twitter: twitter.trim(),
			facebook: facebook.trim(),
		};
		try {
			if (settings) await content.update(settings.id, payload);
			else await content.create(payload);
			notify('success', 'Business contact settings saved.');
		} catch (err) {
			const msg = err instanceof Error ? err.message : 'Unable to save contact settings.';
			setContactError(msg);
			notify('error', msg);
		} finally {
			setSavingContact(false);
		}
	}

	async function saveProfile(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setProfileError('');
		setSavingProfile(true);
		try {
			await auth.updateProfile({ name: profileName.trim(), email: profileEmail.trim() });
			notify('success', 'Profile updated.');
		} catch (err) {
			const msg = err instanceof Error ? err.message : 'Unable to update profile.';
			setProfileError(msg);
			notify('error', msg);
		} finally {
			setSavingProfile(false);
		}
	}

	async function updatePassword(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setPasswordError('');
		if (newPassword.length < 8) {
			setPasswordError('New password must be at least 8 characters.');
			return;
		}
		if (newPassword !== confirmPassword) {
			setPasswordError('New password and confirmation do not match.');
			return;
		}
		setUpdatingPassword(true);
		try {
			await auth.changePassword({
				oldPassword,
				password: newPassword,
				passwordConfirm: confirmPassword,
			});
			setOldPassword('');
			setNewPassword('');
			setConfirmPassword('');
			notify('success', 'Password updated.');
		} catch (err) {
			const msg = err instanceof Error ? err.message : 'Unable to update password.';
			setPasswordError(msg);
			notify('error', msg);
		} finally {
			setUpdatingPassword(false);
		}
	}

	async function confirmDeleteAccount() {
		if (!deleteAccount) return;
		setDeletingAccount(true);
		try {
			const res = await fetch(`/api/auth/users/${deleteAccount.id}`, {
				method: 'DELETE',
				credentials: 'include',
			});
			const json = (await res.json().catch(() => ({}))) as { error?: string };
			if (!res.ok) throw new Error(json.error || 'Unable to delete account.');
			setAccounts((prev) => prev.filter((a) => a.id !== deleteAccount.id));
			notify('success', `Removed ${deleteAccount.email}.`);
			setDeleteAccount(null);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to remove account.');
		} finally {
			setDeletingAccount(false);
		}
	}

	return (
		<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
			{/* Left Column: Business Contact + Team Accounts (7 cols) */}
			<div className="lg:col-span-7 space-y-6">
				<div className="bg-white border border-[#E4E4E7] rounded-lg p-6">
					<div className="pb-4 mb-5 border-b border-[#E4E4E7]">
						<h2 className="font-display text-base font-semibold text-[#18181B]">
							Business contact &amp; socials
						</h2>
						<p className="text-xs text-[#52525B] mt-0.5 m-0">Shown in the public footer and contact links.</p>
					</div>

					<form className="space-y-5" onSubmit={saveContact} noValidate>
						<FormErrorBanner message={contactError} />

						<FormSection title="Contact details">
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<Field label="Contact phone" htmlFor="set-phone">
									<AdminInput id="set-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
								</Field>
								<Field label="WhatsApp number" htmlFor="set-whatsapp">
									<AdminInput id="set-whatsapp" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
								</Field>
							</div>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<Field label="Contact email" htmlFor="set-email">
									<AdminInput id="set-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
								</Field>
								<Field label="Business address" htmlFor="set-address">
									<AdminInput id="set-address" value={address} onChange={(e) => setAddress(e.target.value)} />
								</Field>
							</div>
						</FormSection>

						<FormSection title="Social profiles">
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<Field label="Instagram URL" htmlFor="set-ig">
									<AdminInput
										id="set-ig"
										type="url"
										value={instagram}
										onChange={(e) => setInstagram(e.target.value)}
										placeholder="https://instagram.com/..."
									/>
								</Field>
								<Field label="LinkedIn URL" htmlFor="set-li">
									<AdminInput
										id="set-li"
										type="url"
										value={linkedin}
										onChange={(e) => setLinkedin(e.target.value)}
										placeholder="https://linkedin.com/..."
									/>
								</Field>
							</div>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<Field label="X (Twitter) URL" htmlFor="set-x">
									<AdminInput
										id="set-x"
										type="url"
										value={twitter}
										onChange={(e) => setTwitter(e.target.value)}
										placeholder="https://x.com/..."
									/>
								</Field>
								<Field label="Facebook URL" htmlFor="set-fb">
									<AdminInput
										id="set-fb"
										type="url"
										value={facebook}
										onChange={(e) => setFacebook(e.target.value)}
										placeholder="https://facebook.com/..."
									/>
								</Field>
							</div>
						</FormSection>

						<div className="flex justify-end pt-2 border-t border-[#E4E4E7]">
							<AdminButton type="submit" variant="primary" loading={savingContact}>
								Save contact settings
							</AdminButton>
						</div>
					</form>
				</div>

				{/* Admin Team Accounts */}
				<div className="bg-white border border-[#E4E4E7] rounded-lg p-6">
					<div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-[#E4E4E7]">
						<div>
							<h2 className="font-display text-base font-semibold text-[#18181B]">Team accounts</h2>
							<p className="text-xs text-[#52525B] mt-0.5 m-0">
								<span className="font-mono tabular-nums">{accounts.length}</span>{' '}
								{accounts.length === 1 ? 'account' : 'accounts'} with workspace access.
							</p>
						</div>
						<AdminButton type="button" size="sm" onClick={() => setAddAdminOpen(true)}>
							<UserPlus size={14} aria-hidden="true" />
							<span>Add account</span>
						</AdminButton>
					</div>

					{loadingAccounts ? (
						<p className="text-xs text-[#52525B] py-4 m-0">Loading accounts...</p>
					) : (
						<div className="divide-y divide-[#E4E4E7]">
							{accounts.map((acc) => {
								const isSelf = acc.id === auth.user?.id;
								return (
									<div key={acc.id} className="py-3 flex items-center justify-between gap-3">
										<div className="flex items-center gap-3 min-w-0">
											<span
												className="w-8 h-8 rounded-md bg-[#E7F2D8] text-[#263D09] font-semibold text-xs flex items-center justify-center shrink-0"
												aria-hidden="true"
											>
												{(acc.name || acc.email).charAt(0).toUpperCase()}
											</span>
											<div className="min-w-0">
												<div className="flex items-center gap-2 text-sm font-medium text-[#18181B] truncate">
													<span className="truncate">{acc.name}</span>
													{isSelf && (
														<span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#F7F5F3] border border-[#E4E4E7] text-[#52525B]">
															You
														</span>
													)}
												</div>
												<div className="text-xs text-[#71717A] truncate">{acc.email}</div>
											</div>
										</div>
										<div className="flex items-center gap-2 shrink-0">
											<span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#E7F2D8] text-[#263D09] capitalize">
												<ShieldCheck size={11} aria-hidden="true" />
												{acc.role}
											</span>
											{!isSelf && (
												<button
													type="button"
													onClick={() => setDeleteAccount(acc)}
													aria-label={`Remove ${acc.email}`}
													className="p-1.5 rounded-md text-[#71717A] hover:text-[#BA1A1A] hover:bg-[#FFDAD6] transition-colors duration-150"
												>
													<Trash2 size={14} />
												</button>
											)}
										</div>
									</div>
								);
							})}
						</div>
					)}
				</div>
			</div>

			{/* Right Column: Profile + Change Password (5 cols) */}
			<div className="lg:col-span-5 space-y-6">
				<div className="bg-white border border-[#E4E4E7] rounded-lg p-6">
					<div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E4E4E7]">
						<h2 className="font-display text-base font-semibold text-[#18181B]">Your profile</h2>
						<span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#E7F2D8] text-[#263D09]">
							<ShieldCheck size={12} aria-hidden="true" />
							<span>Admin</span>
						</span>
					</div>

					<form className="space-y-4" onSubmit={saveProfile} noValidate>
						<FormErrorBanner message={profileError} />

						<Field label="Display name" htmlFor="prof-name" required>
							<AdminInput
								id="prof-name"
								value={profileName}
								onChange={(e) => setProfileName(e.target.value)}
								required
							/>
						</Field>
						<Field label="Email address" htmlFor="prof-email" required>
							<AdminInput
								id="prof-email"
								type="email"
								value={profileEmail}
								onChange={(e) => setProfileEmail(e.target.value)}
								required
							/>
						</Field>

						<div className="flex justify-end pt-2 border-t border-[#E4E4E7]">
							<AdminButton type="submit" variant="primary" loading={savingProfile}>
								Save profile
							</AdminButton>
						</div>
					</form>
				</div>

				<div className="bg-white border border-[#E4E4E7] rounded-lg p-6">
					<div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E4E4E7]">
						<h2 className="font-display text-base font-semibold text-[#18181B]">Change password</h2>
						<button
							type="button"
							onClick={() => setShowPasswords((prev) => !prev)}
							className="inline-flex items-center gap-1 text-xs font-medium text-[#52525B] hover:text-[#18181B] active:scale-95 transition-all duration-100"
						>
							{showPasswords ? <EyeOff size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
							<span>{showPasswords ? 'Hide' : 'Show'}</span>
						</button>
					</div>

					<form className="space-y-4" onSubmit={updatePassword} noValidate>
						<FormErrorBanner message={passwordError} />

						<Field label="Current password" htmlFor="pass-old" required>
							<AdminInput
								id="pass-old"
								type={showPasswords ? 'text' : 'password'}
								value={oldPassword}
								onChange={(e) => setOldPassword(e.target.value)}
								autoComplete="current-password"
								required
							/>
						</Field>
						<Field label="New password" htmlFor="pass-new" hint="At least 8 characters" required>
							<AdminInput
								id="pass-new"
								type={showPasswords ? 'text' : 'password'}
								value={newPassword}
								onChange={(e) => setNewPassword(e.target.value)}
								minLength={8}
								autoComplete="new-password"
								required
							/>
						</Field>
						<Field label="Confirm new password" htmlFor="pass-confirm" required>
							<AdminInput
								id="pass-confirm"
								type={showPasswords ? 'text' : 'password'}
								value={confirmPassword}
								onChange={(e) => setConfirmPassword(e.target.value)}
								minLength={8}
								autoComplete="new-password"
								required
							/>
						</Field>

						<div className="flex justify-end pt-2 border-t border-[#E4E4E7]">
							<AdminButton type="submit" variant="secondary" loading={updatingPassword}>
								Update password
							</AdminButton>
						</div>
					</form>
				</div>
			</div>

			{addAdminOpen && (
				<AddAdminModal
					onClose={() => setAddAdminOpen(false)}
					onCreated={(account) => {
						setAccounts((prev) => (prev.some((a) => a.id === account.id) ? prev : [account, ...prev]));
						notify('success', `Created account for ${account.email}.`);
					}}
				/>
			)}

			<ConfirmDialog
				open={Boolean(deleteAccount)}
				title="Remove team account"
				description={`Remove "${deleteAccount?.email || ''}"? They will lose access to the admin workspace immediately.`}
				confirmLabel="Remove account"
				busy={deletingAccount}
				onCancel={() => setDeleteAccount(null)}
				onConfirm={() => void confirmDeleteAccount()}
			/>
		</div>
	);
}
