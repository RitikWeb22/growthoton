'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ExternalLink, LogOut, PanelLeftClose, PanelLeftOpen, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { slugify } from '@/lib/marketplace-meta';
import { ALL_NAV_ITEMS, NAV_GROUPS, type AdminTab } from './shared';
import { OverviewSection } from './overview-section';
import { CategoriesManager, ContractorsManager } from './directory-managers';
import { LeadsManager, MarketingLeadsManager, RegistrationsManager } from './pipeline-managers';
import { AdminSettingsPanel, ContentManager } from './platform-managers';
import { RequirementFormsManager } from './requirement-forms-manager';
import { HomepageControlManager } from './homepage-control-manager';

export function Workspace() {
	const [tab, setTab] = useState<AdminTab>('overview');
	const [collapsed, setCollapsed] = useState(false);
	const [refreshing, setRefreshing] = useState(false);
	const auth = useAuth();
	const router = useRouter();

	const contractors = usePocketbaseRecords('contractors', { sort: '-created', expand: 'category', perPage: 200 });
	const categories = usePocketbaseRecords('categories', { sort: 'sort_order,name', perPage: 100 });
	const leads = usePocketbaseRecords('leads', {
		sort: '-created',
		perPage: 200,
		onRealtimeEvent: (action, record) => {
			if (action === 'created') {
				toast.info(`New customer lead from ${String(record.name || 'a visitor')}`, {
					description: record.category ? `${String(record.category)} · ${String(record.location || '')}` : undefined,
					action: { label: 'View', onClick: () => setTab('leads') },
				});
			}
		},
	});
	const marketing = usePocketbaseRecords('marketing_leads', {
		sort: '-created',
		perPage: 200,
		onRealtimeEvent: (action, record) => {
			if (action === 'created') {
				toast.info(`New marketing inquiry: ${String(record.business || record.name || 'New lead')}`, {
					description: record.service ? String(record.service) : undefined,
					action: { label: 'View', onClick: () => setTab('marketing_leads') },
				});
			}
		},
	});
	const registrations = usePocketbaseRecords('registrations', {
		sort: '-created',
		perPage: 200,
		onRealtimeEvent: (action, record) => {
			if (action === 'created') {
				toast.info(`New business application: ${String(record.name || 'Contractor')}`, {
					description: record.location ? String(record.location) : undefined,
					action: { label: 'Review', onClick: () => setTab('registrations') },
				});
			}
		},
	});
	const content = usePocketbaseRecords('content', { perPage: 50 });

	function notify(type: 'success' | 'error', text: string) {
		if (type === 'success') toast.success(text);
		else toast.error(text);
	}

	async function handleSignOut() {
		await auth.logout();
		router.replace('/login');
		router.refresh();
	}

	async function refreshAll() {
		setRefreshing(true);
		await Promise.all([
			contractors.reload({ silent: true }),
			categories.reload({ silent: true }),
			leads.reload({ silent: true }),
			marketing.reload({ silent: true }),
			registrations.reload({ silent: true }),
			content.reload({ silent: true }),
		]);
		setRefreshing(false);
	}

	const stats = useMemo(() => {
		const totalContractors = contractors.records.length;
		const activeContractors = contractors.records.filter((c) => c.published).length;
		const totalLeads = leads.records.length;
		const newLeads = leads.records.filter((l) => (l.status || 'New') === 'New').length;
		const assignedLeads = leads.records.filter((l) => l.status === 'Assigned' || Boolean(l.contractor)).length;
		const convertedLeads = leads.records.filter((l) => l.status === 'Converted').length;
		const marketingCount = marketing.records.length;
		const newMarketing = marketing.records.filter((m) => (m.status || 'New') === 'New').length;
		const newRegistrations = registrations.records.filter((r) => (r.status || 'New') === 'New').length;
		return {
			totalContractors,
			activeContractors,
			totalLeads,
			newLeads,
			assignedLeads,
			convertedLeads,
			marketingCount,
			newMarketing,
			newRegistrations,
		};
	}, [contractors.records, leads.records, marketing.records, registrations.records]);

	const activeMeta = ALL_NAV_ITEMS.find((n) => n.id === tab);
	const hasDbError = Boolean(
		contractors.error || categories.error || leads.error || marketing.error || registrations.error,
	);
	const displayName = auth.user?.name || auth.user?.email || 'Administrator';

	return (
		<div className="min-h-screen bg-[#f6f7f4] flex flex-col lg:flex-row font-[family-name:var(--font-inter-tight),sans-serif]">
			{/* Refined Light Mossline Editorial Sidebar */}
			<aside
				className={`w-full ${
					collapsed ? 'lg:w-[76px]' : 'lg:w-[260px]'
				} bg-white text-[#10291a] border-b lg:border-b-0 lg:border-r border-[#10291a]/10 lg:sticky lg:top-0 lg:h-screen flex flex-col shrink-0 transition-[width] duration-200`}
			>
				{/* Brand + Collapse */}
				<div
					className={`px-4 py-4 border-b border-[#10291a]/8 flex items-center gap-2 ${
						collapsed ? 'lg:px-2 justify-between lg:flex-col lg:justify-center' : 'justify-between'
					}`}
				>
					<Link href="/admin" className="flex items-center gap-2.5 min-w-0">
						<span className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-[#10291a]/10" aria-hidden="true">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img src="/logo.png" alt="" className="w-full h-full object-cover" width={32} height={32} />
						</span>
						{!collapsed && (
							<div className="flex items-center gap-2 min-w-0">
								<span className="font-semibold text-[15px] text-[#10291a] tracking-[-0.02em] truncate">
									Growthoton
								</span>
								<span className="px-1.5 py-0.5 rounded-[3px] bg-[#c6f35c] text-[#10291a] font-mono text-[9px] font-semibold tracking-[0.12em] uppercase shrink-0">
									Admin
								</span>
							</div>
						)}
					</Link>
					<button
						type="button"
						onClick={() => setCollapsed((prev) => !prev)}
						className="hidden lg:inline-flex text-[#2c4434] hover:text-[#10291a] p-1.5 rounded-md hover:bg-[#f6f7f4] transition-colors duration-150 shrink-0"
						title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
						aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
					>
						{collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
					</button>
				</div>

				{/* Grouped Navigation */}
				<nav
					className="p-3 flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto flex-1"
					aria-label="Admin navigation"
				>
					{NAV_GROUPS.map((group) => (
						<div key={group.group} className="flex lg:flex-col gap-1 shrink-0">
							{!collapsed && (
								<div className="hidden lg:block px-2.5 pb-1 font-mono text-[10px] font-medium tracking-[0.14em] uppercase text-[#2c4434]/65">
									{group.group}
								</div>
							)}
							{group.items.map((item) => {
								const Icon = item.icon;
								const active = tab === item.id;
								const badgeCount = item.badgeKey ? stats[item.badgeKey] : 0;
								return (
									<button
										key={item.id}
										type="button"
										onClick={() => setTab(item.id)}
										title={collapsed ? item.label : undefined}
										className={`group relative flex items-center ${
											collapsed ? 'justify-center px-2' : 'justify-between px-2.5'
										} gap-2.5 py-2 rounded-lg text-[13.5px] whitespace-nowrap active:scale-[0.98] transition-all duration-150 ${
											active
												? 'bg-[#e7ebe8] text-[#10291a] font-semibold'
												: 'text-[#2c4434] font-medium hover:text-[#10291a] hover:bg-[#f6f7f4]'
										}`}
									>
										{active && !collapsed && (
											<span
												className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#10291a]"
												aria-hidden="true"
											/>
										)}
										<span className="flex items-center gap-2.5 min-w-0">
											<span
												className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors duration-150 ${
													active
														? 'bg-[#10291a] text-[#c6f35c]'
														: 'bg-[#f6f7f4] text-[#2c4434] group-hover:bg-[#e7ebe8] group-hover:text-[#10291a]'
												}`}
												aria-hidden="true"
											>
												<Icon size={14} />
											</span>
											{!collapsed && <span className="truncate">{item.label}</span>}
										</span>
										{!collapsed && badgeCount > 0 && (
											<span
												className={`font-mono text-[10.5px] px-1.5 py-0.5 rounded-[3px] tabular-nums leading-none shrink-0 ${
													active ? 'bg-[#10291a] text-[#c6f35c]' : 'bg-[#c6f35c] text-[#10291a]'
												}`}
											>
												{badgeCount}
											</span>
										)}
										{collapsed && badgeCount > 0 && (
											<span
												className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#4f8a12] ring-2 ring-white"
												aria-hidden="true"
											/>
										)}
									</button>
								);
							})}
						</div>
					))}
				</nav>

				{/* Live Connection Status + Account Footer */}
				<div className="mt-auto p-3 border-t border-[#10291a]/8 hidden lg:flex flex-col gap-2.5 bg-[#f6f7f4]/60">
					{!collapsed && (
						<div className="flex items-center justify-between gap-2 px-2 py-0.5 text-[11px] font-medium text-[#2c4434]">
							<span className="flex items-center gap-1.5 min-w-0">
								<span
									className={`w-2 h-2 rounded-full shrink-0 ${hasDbError ? 'bg-rose-500' : 'bg-[#4f8a12]'}`}
									aria-hidden="true"
								/>
								<span className="truncate">{hasDbError ? 'Database offline' : 'Database connected'}</span>
							</span>
							<span className="font-mono text-[9.5px] uppercase tracking-[0.12em] px-1.5 py-0.5 rounded-[3px] bg-white border border-[#10291a]/10 text-[#10291a] shrink-0">
								{leads.wsStatus === 'open' ? 'Live' : leads.wsStatus === 'connecting' ? 'Sync' : 'Idle'}
							</span>
						</div>
					)}

					<div
						className={`flex items-center ${
							collapsed ? 'justify-center' : 'justify-between gap-2'
						} bg-white border border-[#10291a]/10 rounded-lg p-2`}
					>
						{!collapsed && (
							<button
								type="button"
								onClick={() => setTab('settings')}
								className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-85 transition-opacity"
							>
								<span
									className="w-8 h-8 rounded-md bg-[#10291a] text-[#c6f35c] font-semibold text-xs flex items-center justify-center shrink-0"
									aria-hidden="true"
								>
									{displayName.charAt(0).toUpperCase()}
								</span>
								<div className="min-w-0">
									<div className="text-xs font-semibold text-[#10291a] truncate">{displayName}</div>
									<div className="text-[10.5px] text-[#2c4434]/75 truncate">{auth.user?.email}</div>
								</div>
							</button>
						)}
						<button
							type="button"
							onClick={() => void handleSignOut()}
							title="Sign out"
							aria-label="Sign out"
							className="p-1.5 rounded-md text-[#2c4434] hover:text-rose-700 hover:bg-rose-50 transition-colors duration-150 shrink-0"
						>
							<LogOut size={15} aria-hidden="true" />
						</button>
					</div>
				</div>
			</aside>

			{/* Main Content */}
			<div className="flex-1 flex flex-col min-w-0">
				<header className="bg-white border-b border-[#10291a]/10 px-6 py-4 flex items-center justify-between gap-4 sticky top-0 z-20">
					<div className="flex items-center gap-3 min-w-0">
						<span className="hidden sm:inline-flex px-2 py-0.5 rounded-[3px] bg-[#c6f35c] text-[#10291a] font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
							Live
						</span>
						<h1 className="text-[19px] font-semibold text-[#10291a] tracking-[-0.025em] truncate">
							{activeMeta?.label}
						</h1>
					</div>
					<div className="flex items-center gap-2">
						<button
							type="button"
							onClick={() => void refreshAll()}
							className="inline-flex items-center gap-1.5 text-xs font-medium text-[#10291a] bg-[#f6f7f4] border border-[#10291a]/12 px-3 py-1.5 rounded-md hover:bg-[#e7ebe8] active:scale-[0.97] transition-all duration-150"
						>
							<RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
							<span>Refresh</span>
						</button>
						<Link
							href="/"
							className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#f6f7f4] bg-[#10291a] px-3 py-1.5 rounded-md hover:bg-[#2c4434] active:scale-[0.97] transition-all duration-150"
						>
							<span>Public website</span>
							<ExternalLink size={12} aria-hidden="true" />
						</Link>
						<button
							type="button"
							onClick={() => void handleSignOut()}
							className="lg:hidden text-xs font-medium text-rose-800 border border-rose-200 bg-rose-50 px-3 py-1.5 rounded-md"
						>
							Sign out
						</button>
					</div>
				</header>

				{hasDbError && (
					<div className="mx-6 mt-4">
						<div
							className="rounded-lg bg-rose-50 border border-rose-200/80 px-4 py-3 text-sm text-rose-800 flex items-center justify-between gap-3"
							role="alert"
						>
							<span>Database connection unavailable. Some collections could not load.</span>
							<button
								type="button"
								onClick={() => void refreshAll()}
								className="text-xs font-semibold underline shrink-0"
							>
								Retry
							</button>
						</div>
					</div>
				)}

				<main className="p-6 flex-1 max-w-[1400px] w-full">
					{tab === 'overview' && (
						<OverviewSection
							stats={stats}
							leads={leads.records}
							contractors={contractors.records}
							marketing={marketing.records}
							registrations={registrations.records}
							onNavigate={setTab}
						/>
					)}

					{tab === 'contractors' && (
						<ContractorsManager
							records={contractors}
							categories={categories.records}
							notify={notify}
						/>
					)}

					{tab === 'categories' && <CategoriesManager records={categories} notify={notify} />}

					{tab === 'leads' && (
						<LeadsManager
							records={leads}
							contractors={contractors.records}
							categories={categories.records}
							contentRecords={content.records}
							notify={notify}
						/>
					)}

					{tab === 'marketing_leads' && <MarketingLeadsManager records={marketing} notify={notify} />}

					{tab === 'registrations' && (
						<RegistrationsManager
							records={registrations}
							onConvertToContractor={async (reg) => {
								try {
									const matchedCat = categories.records.find(
										(c) => c.name.toLowerCase() === String(reg.category || '').toLowerCase(),
									);
									await contractors.create({
										name: reg.name,
										slug: slugify(reg.name),
										category: matchedCat?.id || '',
										location: reg.location || '',
										description: reg.message || '',
										phone: reg.phone || '',
										whatsapp: reg.phone || '',
										email: reg.email || '',
										published: false,
										verified: false,
										featured: false,
									});
									await registrations.update(reg.id, { status: 'Approved' });
									notify('success', `Created draft contractor profile for ${reg.name}.`);
								} catch (err) {
									notify('error', err instanceof Error ? err.message : 'Unable to convert registration.');
								}
							}}
							notify={notify}
						/>
					)}

					{tab === 'homepage_control' && (
						<HomepageControlManager
							contentRecords={content}
							contractors={contractors.records}
							notify={notify}
						/>
					)}

					{tab === 'requirement_forms' && (
						<RequirementFormsManager contentRecords={content} notify={notify} />
					)}

					{tab === 'content' && <ContentManager records={content} notify={notify} />}

					{tab === 'settings' && <AdminSettingsPanel content={content} auth={auth} notify={notify} />}
				</main>
			</div>
		</div>
	);
}
