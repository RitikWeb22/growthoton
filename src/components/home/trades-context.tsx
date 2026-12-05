'use client';

import { createContext, useContext, useMemo } from 'react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { getCategoryMeta, type CategoryMeta } from '@/lib/marketplace-meta';

export type Trade = {
	id: string;
	name: string;
	meta: CategoryMeta;
	count: number;
	href: string;
};

const FALLBACK_TRADES = [
	'Construction',
	'Interior design',
	'Renovation',
	'Electrical',
	'Plumbing',
	'Painting',
	'Architecture',
	'HVAC',
	'Waterproofing',
	'Home maintenance',
];

type TradesValue = { trades: Trade[]; isLive: boolean; isLoading: boolean };

const TradesContext = createContext<TradesValue | null>(null);

export function TradesProvider({ children }: { children: React.ReactNode }) {
	const catQuery = usePocketbaseRecords('categories', { sort: 'sort_order,created', perPage: 30 });
	const conQuery = usePocketbaseRecords('contractors', { perPage: 200 });

	const value = useMemo<TradesValue>(() => {
		const countByCat = new Map<string, number>();
		for (const c of conQuery.records) {
			if (c.category) countByCat.set(c.category, (countByCat.get(c.category) || 0) + 1);
		}

		const live = catQuery.records
			.filter((c) => c.visible !== false)
			.sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
			.map<Trade>((c) => ({
				id: c.id,
				name: c.name,
				meta: getCategoryMeta(c.name, c.description, c.icon),
				count: countByCat.get(c.id) || 0,
				href: `/contractors?category=${c.id}`,
			}));

		if (live.length > 0) {
			return { trades: live, isLive: true, isLoading: false };
		}

		return {
			trades: FALLBACK_TRADES.map((name) => ({
				id: name.toLowerCase().replace(/\s+/g, '-'),
				name,
				meta: getCategoryMeta(name),
				count: 0,
				href: `/contractors?q=${encodeURIComponent(name)}`,
			})),
			isLive: false,
			isLoading: catQuery.isLoading,
		};
	}, [catQuery.records, catQuery.isLoading, conQuery.records]);

	return <TradesContext.Provider value={value}>{children}</TradesContext.Provider>;
}

export function useTrades() {
	const ctx = useContext(TradesContext);
	if (!ctx) throw new Error('useTrades must be used inside TradesProvider');
	return ctx;
}
