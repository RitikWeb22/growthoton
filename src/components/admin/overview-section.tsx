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
	New: 'bg-[#0a58ca]',
	Contacted: 'bg-amber-500',
	Assigned: 'bg-indigo-500',
	'In Progress': 'bg-orange-500',
	Converted: 'bg-emerald-500',
	Lost: 'bg-slate-300',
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
		{ tab: 'leads', label: 'New customer leads', count: stats.newLeads, icon: ClipboardList },
		{ tab: 'registrations', label: 'Pending business applications', count: stats.newRegistrations, icon: UserPlus },
		{ tab: 'marketing_leads', label: 'New marketing inquiries', count: stats.newMarketing, icon: TrendingUp },
	];

	return (
		<div className="space-y-6">
			{/* Asymmetric Hero: Lead Dispatch Funnel (7 cols) + Action Queue (5 cols) */}
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
				<section
					aria-label="Customer lead pipeline"
					className="lg:col-span-7 bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between"
				>
					<div>
						<div className="flex items-start justify-between gap-4">
							<div>
								<div className="text-xs font-medium text-slate-500">Customer lead pipeline</div>
								<div className="flex items-baseline gap-3 mt-1">
									<span className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
										{stats.totalLeads}
									</span>
									<span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full tabular-nums">
										{conversionRate}% converted
									</span>
								</div>
							</div>
							<button
								type="button"
								onClick={() => onNavigate('leads')}
								className="text-xs font-semibold text-[#0a58ca] hover:underline shrink-0"
							>
								Manage leads
							</button>
						</div>

						{/* Segmented Pipeline Bar */}
						<div className="mt-5 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex gap-0.5">
							{stats.totalLeads === 0 ? (
								<div className="h-full w-full bg-slate-100" />
							) : (
								funnelStages.map((stage) =>
									stage.count > 0 ? (
										<div
											key={stage.status}
											className={`h-full ${FUNNEL_COLORS[stage.status] || 'bg-slate-400'}`}
											style={{ width: `${Math.max(stage.pct, 4)}%` }}
											title={`${stage.status}: ${stage.count}`}
										/>
									) : null,
								)
							)}
						</div>
					</div>

					{/* Stage Breakdown */}
					<div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mt-5 pt-4 border-t border-slate-100">
						{funnelStages.map((stage) => (
							<div key={stage.status}>
								<div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
									<span
										className={`w-2 h-2 rounded-full shrink-0 ${FUNNEL_COLORS[stage.status] || 'bg-slate-400'}`}
										aria-hidden="true"
									/>
									<span className="truncate">{stage.status}</span>
								</div>
								<div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">{stage.count}</div>
							</div>
						))}
					</div>
				</section>

				<section
					aria-label="Action required"
					className="lg:col-span-5 bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between"
				>
					<h2 className="text-sm font-bold text-slate-900 mb-3">Action required</h2>

					<div className="divide-y divide-slate-100 flex-1 flex flex-col justify-center">
						{triageRows.map((row) => {
							const Icon = row.icon;
							const pending = row.count > 0;
							return (
								<button
									key={row.tab}
									type="button"
									onClick={() => onNavigate(row.tab)}
									className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left group"
								>
									<div className="flex items-center gap-3 min-w-0">
										<Icon
											size={16}
											className={`shrink-0 ${pending ? 'text-[#0a58ca]' : 'text-slate-400'}`}
											aria-hidden="true"
										/>
										<span className="text-sm font-semibold text-slate-900 group-hover:text-[#0a58ca] transition-colors truncate">
											{row.label}
										</span>
									</div>

									<span
										className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums shrink-0 ${
											pending ? 'bg-[#0a58ca] text-white' : 'bg-slate-100 text-slate-500'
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

			{/* Unified Directory & Pipeline Strip */}
			<section
				aria-label="Marketplace summary"
				className="bg-white border border-slate-200/80 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100"
			>
				<div className="p-4">
					<div className="text-xs font-medium text-slate-500">Published contractors</div>
					<div className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">
						{stats.activeContractors}
						<span className="text-xs font-medium text-slate-400 ml-1">/ {stats.totalContractors}</span>
					</div>
				</div>

				<div className="p-4">
					<div className="text-xs font-medium text-slate-500">Verified profiles</div>
					<div className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">{verifiedCount}</div>
				</div>

				<div className="p-4">
					<div className="text-xs font-medium text-slate-500">Assigned leads</div>
					<div className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">{stats.assignedLeads}</div>
				</div>

				<div className="p-4">
					<div className="text-xs font-medium text-slate-500">Marketing inquiries</div>
					<div className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">{stats.marketingCount}</div>
				</div>
			</section>

			{/* Demand Chart + Recent Inquiries */}
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
				<div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-xl p-5">
					<h2 className="text-sm font-bold text-slate-900 mb-4">Demand by service category</h2>
					{leadsByCategory.length === 0 ? (
						<div className="py-14 text-center">
							<p className="text-sm text-slate-500 m-0">No customer leads recorded yet.</p>
						</div>
					) : (
						<div className="h-64">
							<ResponsiveContainer width="100%" height="100%">
								<BarChart data={leadsByCategory}>
									<CartesianGrid vertical={false} stroke="#eef2f7" />
									<XAxis
										dataKey="name"
										tick={{ fontSize: 11, fill: '#64748b' }}
										axisLine={false}
										tickLine={false}
									/>
									<YAxis
										allowDecimals={false}
										tick={{ fontSize: 11, fill: '#64748b' }}
										axisLine={false}
										tickLine={false}
									/>
									<Tooltip
										contentStyle={{
											borderRadius: '0.65rem',
											border: '1px solid #e2e8f0',
											fontSize: '12px',
										}}
									/>
									<Bar dataKey="count" fill="#0a58ca" radius={[5, 5, 0, 0]} />
								</BarChart>
							</ResponsiveContainer>
						</div>
					)}
				</div>

				<div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col">
					<div className="flex items-center justify-between mb-3">
						<h2 className="text-sm font-bold text-slate-900">Recent customer inquiries</h2>
						<button
							type="button"
							onClick={() => onNavigate('leads')}
							className="text-xs font-semibold text-[#0a58ca] hover:underline"
						>
							View all
						</button>
					</div>
					{leads.length === 0 ? (
						<p className="text-sm text-slate-500 py-12 text-center my-auto">No inquiries yet.</p>
					) : (
						<div className="divide-y divide-slate-100">
							{leads.slice(0, 5).map((l) => (
								<div key={l.id} className="py-2.5 flex items-center justify-between gap-3">
									<div className="min-w-0">
										<div className="text-sm font-semibold text-slate-900 truncate">{l.name}</div>
										<div className="text-xs text-slate-500 truncate">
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
				<div className="bg-white border border-slate-200/80 rounded-xl p-5">
					<div className="flex items-center justify-between mb-3">
						<h2 className="text-sm font-bold text-slate-900">Recent marketing inquiries</h2>
						<button
							type="button"
							onClick={() => onNavigate('marketing_leads')}
							className="text-xs font-semibold text-[#0a58ca] hover:underline"
						>
							View all
						</button>
					</div>
					{marketing.length === 0 ? (
						<p className="text-sm text-slate-500 py-8 text-center">No marketing inquiries yet.</p>
					) : (
						<div className="divide-y divide-slate-100">
							{marketing.slice(0, 4).map((m) => (
								<div key={m.id} className="py-2.5 flex items-center justify-between gap-3">
									<div className="min-w-0">
										<div className="text-sm font-semibold text-slate-900 truncate">{m.business || m.name}</div>
										<div className="text-xs text-slate-500 truncate">{m.service || 'Marketing consultation'}</div>
									</div>
									<StatusPill status={m.status} />
								</div>
							))}
						</div>
					)}
				</div>

				<div className="bg-white border border-slate-200/80 rounded-xl p-5">
					<div className="flex items-center justify-between mb-3">
						<h2 className="text-sm font-bold text-slate-900">Recent business applications</h2>
						<button
							type="button"
							onClick={() => onNavigate('registrations')}
							className="text-xs font-semibold text-[#0a58ca] hover:underline"
						>
							View all
						</button>
					</div>
					{registrations.length === 0 ? (
						<p className="text-sm text-slate-500 py-8 text-center">No applications yet.</p>
					) : (
						<div className="divide-y divide-slate-100">
							{registrations.slice(0, 4).map((r) => (
								<div key={r.id} className="py-2.5 flex items-center justify-between gap-3">
									<div className="min-w-0">
										<div className="text-sm font-semibold text-slate-900 truncate">{r.name}</div>
										<div className="text-xs text-slate-500 truncate">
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
