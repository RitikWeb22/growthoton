'use client';

import { useMemo } from 'react';
import { ClipboardList, TrendingUp, UserPlus } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DbRecord } from '@/hooks/use-pocketbase-records';
import { LEAD_STATUSES } from '@/lib/marketplace-meta';
import { StatusPill, type AdminTab } from './shared';

export interface OverviewStats {
	totalContractors: number;
	activeContractors: number;
	totalLeads: number;
	newLeads: number;
	assignedLeads: number;
	convertedLeads: number;
	marketingCount: number;
	newMarketing: number;
	newRegistrations: number;
}

const FUNNEL_COLORS: Record<string, string> = {
	New: 'bg-[#10291a]',
	Assigned: 'bg-[#2c4434]',
	Contacted: 'bg-[#4f8a12]',
	Converted: 'bg-[#c6f35c]',
	Closed: 'bg-[#d7ddd9]',
	Lost: 'bg-[#E4E4E7]',
};

export function OverviewSection({
	stats,
	leads,
	contractors,
	marketing,
	registrations,
	onNavigate,
}: {
	stats: OverviewStats;
	leads: DbRecord[];
	contractors: DbRecord[];
	marketing: DbRecord[];
	registrations: DbRecord[];
	onNavigate: (tab: AdminTab) => void;
}) {
	const verifiedCount = useMemo(
		() => contractors.filter((c) => Boolean(c.verified)).length,
		[contractors],
	);

	const conversionRate = useMemo(() => {
		if (stats.totalLeads === 0) return 0;
		return Math.round((stats.convertedLeads / stats.totalLeads) * 100);
	}, [stats.convertedLeads, stats.totalLeads]);

	const leadsByCategory = useMemo(() => {
		const map = new Map<string, number>();
		for (const l of leads) {
			const key = l.category || 'Uncategorized';
			map.set(key, (map.get(key) || 0) + 1);
		}
		return Array.from(map.entries())
			.map(([name, count]) => ({ name, count }))
			.sort((a, b) => b.count - a.count)
			.slice(0, 8);
	}, [leads]);

	const funnelStages = useMemo(() => {
		const counts = new Map<string, number>();
		for (const s of LEAD_STATUSES) counts.set(s, 0);
		for (const l of leads) {
			const s = l.status || 'New';
			counts.set(s, (counts.get(s) || 0) + 1);
		}
		return LEAD_STATUSES.map((status) => ({
			status,
			count: counts.get(status) || 0,
			pct: stats.totalLeads > 0 ? Math.round(((counts.get(status) || 0) / stats.totalLeads) * 100) : 0,
		}));
	}, [leads, stats.totalLeads]);

	const triageRows: {
		tab: AdminTab;
		label: string;
		count: number;
		icon: typeof ClipboardList;
	}[] = [
		{ tab: 'leads', label: 'New quote requests', count: stats.newLeads, icon: ClipboardList },
		{ tab: 'registrations', label: 'Pending practice applications', count: stats.newRegistrations, icon: UserPlus },
		{ tab: 'marketing_leads', label: 'New marketing requests', count: stats.newMarketing, icon: TrendingUp },
	];

	return (
		<div className="space-y-5">
			{/* Top Split: Request Pipeline (7 cols) + Action Queue (5 cols) */}
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
				<section
					aria-label="Customer request pipeline"
					className="lg:col-span-7 bg-white border border-[#10291a]/12 rounded-xl p-6 flex flex-col justify-between"
				>
					<div>
						<div className="flex items-start justify-between gap-4">
							<div>
								<div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#2c4434]">
									Customer request pipeline
								</div>
								<div className="flex items-baseline gap-3 mt-2">
									<span className="text-[38px] leading-none font-semibold text-[#10291a] tabular-nums tracking-[-0.04em]">
										{stats.totalLeads}
									</span>
									<span className="font-mono text-[10.5px] font-medium text-[#10291a] bg-[#c6f35c] px-2 py-0.5 rounded-[3px] uppercase tracking-[0.08em] tabular-nums">
										{conversionRate}% converted
									</span>
								</div>
							</div>
							<button
								type="button"
								onClick={() => onNavigate('leads')}
								className="font-mono text-[11px] uppercase tracking-[0.1em] font-medium text-[#10291a] hover:text-[#4f8a12] underline underline-offset-4 active:scale-[0.97] transition-all duration-150 shrink-0"
							>
								Manage requests
							</button>
						</div>

						{/* Segmented Pipeline Bar */}
						<div className="mt-6 h-2.5 w-full rounded-[3px] bg-[#e7ebe8] overflow-hidden flex gap-0.5">
							{stats.totalLeads === 0 ? (
								<div className="h-full w-full bg-[#F7F5F3]" />
							) : (
								funnelStages.map((stage) =>
									stage.count > 0 ? (
										<div
											key={stage.status}
											className={`h-full ${FUNNEL_COLORS[stage.status] || 'bg-[#71717A]'}`}
											style={{ width: `${Math.max(stage.pct, 4)}%` }}
											title={`${stage.status}: ${stage.count}`}
										/>
									) : null,
								)
							)}
						</div>
					</div>

					{/* Stage Breakdown */}
					<div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-5 pt-4 border-t border-[#E4E4E7]">
						{funnelStages.map((stage) => (
							<div key={stage.status}>
								<div className="flex items-center gap-1.5 text-[11px] font-medium text-[#52525B]">
									<span
										className={`w-2 h-2 rounded-full shrink-0 ${FUNNEL_COLORS[stage.status] || 'bg-[#71717A]'}`}
										aria-hidden="true"
									/>
									<span className="truncate">{stage.status}</span>
								</div>
								<div className="font-mono text-[15px] font-normal text-[#18181B] mt-1 tabular-nums">
									{stage.count}
								</div>
							</div>
						))}
					</div>
				</section>

				<section
					aria-label="Action required"
					className="lg:col-span-5 bg-white border border-[#E4E4E7] rounded-lg p-5 flex flex-col justify-between"
				>
					<h2 className="font-display text-[14px] font-semibold text-[#18181B] mb-3">Action required</h2>

					<div className="divide-y divide-[#E4E4E7] flex-1 flex flex-col justify-center">
						{triageRows.map((row) => {
							const Icon = row.icon;
							const pending = row.count > 0;
							return (
								<button
									key={row.tab}
									type="button"
									onClick={() => onNavigate(row.tab)}
									className="py-3 first:pt-1 last:pb-1 px-2 -mx-2 rounded-md flex items-center justify-between gap-3 text-left hover:bg-[#F7F5F3] active:scale-[0.99] transition-all duration-150"
								>
									<div className="flex items-center gap-2.5 min-w-0">
										<Icon
											size={15}
											className={`shrink-0 ${pending ? 'text-[#456818]' : 'text-[#71717A]'}`}
											aria-hidden="true"
										/>
										<span className="text-[13.5px] font-medium text-[#18181B] truncate">
											{row.label}
										</span>
									</div>

									<span
										className={`font-mono text-[12px] px-2.5 py-0.5 rounded-full tabular-nums shrink-0 ${
											pending ? 'bg-[#18181B] text-white' : 'bg-[#F7F5F3] text-[#71717A]'
										}`}
									>
										{row.count}
									</span>
								</button>
							);
						})}
					</div>
				</section>
			</div>

			{/* Unified Directory & Pipeline Ledger Strip */}
			<section
				aria-label="Marketplace summary"
				className="bg-white border border-[#E4E4E7] rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E4E4E7]"
			>
				<div className="p-4">
					<div className="text-[12px] font-medium text-[#52525B]">Published specialists</div>
					<div className="font-mono text-[20px] text-[#18181B] mt-1 tabular-nums">
						{stats.activeContractors}
						<span className="text-[12px] text-[#71717A] ml-1">/ {stats.totalContractors}</span>
					</div>
				</div>

				<div className="p-4">
					<div className="text-[12px] font-medium text-[#52525B]">Verified profiles</div>
					<div className="font-mono text-[20px] text-[#18181B] mt-1 tabular-nums">{verifiedCount}</div>
				</div>

				<div className="p-4">
					<div className="text-[12px] font-medium text-[#52525B]">Assigned requests</div>
					<div className="font-mono text-[20px] text-[#18181B] mt-1 tabular-nums">{stats.assignedLeads}</div>
				</div>

				<div className="p-4">
					<div className="text-[12px] font-medium text-[#52525B]">Marketing requests</div>
					<div className="font-mono text-[20px] text-[#18181B] mt-1 tabular-nums">{stats.marketingCount}</div>
				</div>
			</section>

			{/* Demand Chart + Recent Requests */}
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
				<div className="lg:col-span-7 bg-white border border-[#E4E4E7] rounded-lg p-5">
					<h2 className="font-display text-[14px] font-semibold text-[#18181B] mb-4">
						Demand by service category
					</h2>
					{leadsByCategory.length === 0 ? (
						<div className="py-14 text-center">
							<p className="text-[13.5px] text-[#52525B] m-0">No customer requests recorded yet.</p>
						</div>
					) : (
						<div className="h-64">
							<ResponsiveContainer width="100%" height="100%">
								<BarChart data={leadsByCategory}>
									<CartesianGrid vertical={false} stroke="#E4E4E7" />
									<XAxis
										dataKey="name"
										tick={{ fontSize: 11, fill: '#52525B' }}
										axisLine={false}
										tickLine={false}
									/>
									<YAxis
										allowDecimals={false}
										tick={{ fontSize: 11, fill: '#52525B' }}
										axisLine={false}
										tickLine={false}
									/>
									<Tooltip
										contentStyle={{
											borderRadius: '6px',
											border: '1px solid #E4E4E7',
											fontSize: '12px',
											boxShadow: 'none',
										}}
									/>
									<Bar dataKey="count" fill="#18181B" radius={[4, 4, 0, 0]} />
								</BarChart>
							</ResponsiveContainer>
						</div>
					)}
				</div>

				<div className="lg:col-span-5 bg-white border border-[#E4E4E7] rounded-lg p-5 flex flex-col">
					<div className="flex items-center justify-between mb-3">
						<h2 className="font-display text-[14px] font-semibold text-[#18181B]">
							Recent quote requests
						</h2>
						<button
							type="button"
							onClick={() => onNavigate('leads')}
							className="text-[12px] font-medium text-[#18181B] hover:underline underline-offset-4"
						>
							View all
						</button>
					</div>
					{leads.length === 0 ? (
						<p className="text-[13.5px] text-[#52525B] py-12 text-center my-auto">No requests yet.</p>
					) : (
						<div className="divide-y divide-[#E4E4E7]">
							{leads.slice(0, 5).map((l) => (
								<div key={l.id} className="py-2.5 flex items-center justify-between gap-3">
									<div className="min-w-0">
										<div className="text-[13.5px] font-medium text-[#18181B] truncate">{l.name}</div>
										<div className="text-[12px] text-[#52525B] truncate">
											{l.category || 'General'} · {l.location || 'No location'}
										</div>
									</div>
									<StatusPill status={l.status} />
								</div>
							))}
						</div>
					)}
				</div>
			</div>

			{/* Bottom Queues */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
				<div className="bg-white border border-[#E4E4E7] rounded-lg p-5">
					<div className="flex items-center justify-between mb-3">
						<h2 className="font-display text-[14px] font-semibold text-[#18181B]">
							Recent marketing requests
						</h2>
						<button
							type="button"
							onClick={() => onNavigate('marketing_leads')}
							className="text-[12px] font-medium text-[#18181B] hover:underline underline-offset-4"
						>
							View all
						</button>
					</div>
					{marketing.length === 0 ? (
						<p className="text-[13.5px] text-[#52525B] py-8 text-center">No marketing requests yet.</p>
					) : (
						<div className="divide-y divide-[#E4E4E7]">
							{marketing.slice(0, 4).map((m) => (
								<div key={m.id} className="py-2.5 flex items-center justify-between gap-3">
									<div className="min-w-0">
										<div className="text-[13.5px] font-medium text-[#18181B] truncate">
											{m.business || m.name}
										</div>
										<div className="text-[12px] text-[#52525B] truncate">
											{m.service || 'Marketing consultation'}
										</div>
									</div>
									<StatusPill status={m.status} />
								</div>
							))}
						</div>
					)}
				</div>

				<div className="bg-white border border-[#E4E4E7] rounded-lg p-5">
					<div className="flex items-center justify-between mb-3">
						<h2 className="font-display text-[14px] font-semibold text-[#18181B]">
							Recent practice applications
						</h2>
						<button
							type="button"
							onClick={() => onNavigate('registrations')}
							className="text-[12px] font-medium text-[#18181B] hover:underline underline-offset-4"
						>
							View all
						</button>
					</div>
					{registrations.length === 0 ? (
						<p className="text-[13.5px] text-[#52525B] py-8 text-center">No applications yet.</p>
					) : (
						<div className="divide-y divide-[#E4E4E7]">
							{registrations.slice(0, 4).map((r) => (
								<div key={r.id} className="py-2.5 flex items-center justify-between gap-3">
									<div className="min-w-0">
										<div className="text-[13.5px] font-medium text-[#18181B] truncate">{r.name}</div>
										<div className="text-[12px] text-[#52525B] truncate">
											{r.category || 'General'} · {r.location || 'No location'}
										</div>
									</div>
									<StatusPill status={r.status} />
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
