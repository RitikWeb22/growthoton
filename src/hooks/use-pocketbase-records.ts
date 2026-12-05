'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
	connectRealtime,
	type RealtimeClientMessage,
	type RealtimeConnection,
	type RealtimeStatus,
} from '@/lib/realtime-client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DbRecord = Record<string, any> & { id: string };

export type RealtimeAction = 'created' | 'updated' | 'deleted';

type CollectionListener = (msg: RealtimeClientMessage) => void;
type StatusListener = (status: RealtimeStatus) => void;

let sharedConn: RealtimeConnection | null = null;
let sharedStatus: RealtimeStatus = 'closed';
const messageListeners = new Set<CollectionListener>();
const statusListeners = new Set<StatusListener>();

export function subscribeMarketplaceRealtime(onMsg: CollectionListener, onStatusChange?: StatusListener) {
	messageListeners.add(onMsg);
	if (onStatusChange) {
		statusListeners.add(onStatusChange);
		onStatusChange(sharedStatus);
	}

	if (!sharedConn && typeof window !== 'undefined') {
		sharedConn = connectRealtime({
			roomId: 'marketplace',
			onMessage: (msg) => {
				for (const listener of messageListeners) {
					listener(msg);
				}
			},
			onStatus: (next) => {
				sharedStatus = next;
				for (const listener of statusListeners) {
					listener(next);
				}
			},
		});
	}

	return () => {
		messageListeners.delete(onMsg);
		if (onStatusChange) {
			statusListeners.delete(onStatusChange);
		}
		if (messageListeners.size === 0 && sharedConn) {
			sharedConn.close();
			sharedConn = null;
			sharedStatus = 'closed';
		}
	};
}

type RecordsOptions<T extends DbRecord = DbRecord> = {
	sort?: string;
	filter?: string;
	expand?: string;
	perPage?: number;
	realtime?: boolean;
	enabled?: boolean;
	category?: string;
	location?: string;
	q?: string;
	recordKey?: string;
	onRealtimeEvent?: (action: RealtimeAction, record: T) => void;
};

type RecordData = FormData | Record<string, unknown>;

export function usePocketbaseRecords<T extends DbRecord = DbRecord>(
	collection: string,
	{
		sort,
		perPage,
		realtime = true,
		enabled = true,
		category,
		location,
		q,
		recordKey,
		onRealtimeEvent,
	}: RecordsOptions<T> = {},
) {
	const [records, setRecords] = useState<T[]>([]);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [totalItems, setTotalItems] = useState(0);
	const [isLoading, setIsLoading] = useState(enabled);
	const [error, setError] = useState<unknown>(null);
	const [wsStatus, setWsStatus] = useState<RealtimeStatus>('closed');
	const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
	const request = useRef(0);
	const onEventRef = useRef(onRealtimeEvent);
	onEventRef.current = onRealtimeEvent;

	const load = useCallback(
		async (opts?: { silent?: boolean }) => {
			if (!enabled) {
				setRecords([]);
				setIsLoading(false);
				return;
			}

			const current = ++request.current;
			if (!opts?.silent) {
				setIsLoading(true);
			}
			setError(null);

			try {
				const params = new URLSearchParams();
				if (sort) params.set('sort', sort);
				if (perPage) params.set('perPage', String(perPage));
				if (category) params.set('category', category);
				if (location) params.set('location', location);
				if (q) params.set('q', q);
				if (recordKey) params.set('key', recordKey);

				const res = await fetch(`/api/collections/${collection}?${params.toString()}`, {
					credentials: 'include',
					cache: 'no-store',
				});
				if (!res.ok) {
					throw new Error(`Failed to load ${collection}`);
				}
				const data = (await res.json()) as { items: T[] };
				if (current === request.current) {
					const items = data.items || [];
					setRecords(items);
					setTotalPages(1);
					setTotalItems(items.length);
					setLastSyncedAt(Date.now());
				}
			} catch (loadError) {
				if (current === request.current) {
					setError(loadError);
				}
			} finally {
				if (current === request.current && !opts?.silent) {
					setIsLoading(false);
				}
			}
		},
		[collection, sort, perPage, enabled, category, location, q, recordKey],
	);

	useEffect(() => {
		void load();
	}, [load]);

	useEffect(() => {
		if (!enabled || !realtime) return;

		return subscribeMarketplaceRealtime(
			(msg) => {
				if (msg.type === 'collection_event' && msg.collection === collection) {
					const action = msg.action as RealtimeAction;
					const record = (msg.record || {}) as T;

					// Instant optimistic patch for zero-latency UI updates
					if (action === 'created' && record.id) {
						setRecords((prev) => (prev.some((item) => item.id === record.id) ? prev : [record, ...prev]));
					} else if (action === 'updated' && record.id) {
						setRecords((prev) => prev.map((item) => (item.id === record.id ? { ...item, ...record } : item)));
					} else if (action === 'deleted' && record.id) {
						setRecords((prev) => prev.filter((item) => item.id !== record.id));
					}
					setLastSyncedAt(Date.now());

					// Reconcile sort order / filters silently in the background
					void load({ silent: true });
					onEventRef.current?.(action, record);
				}
			},
			setWsStatus,
		);
	}, [collection, enabled, realtime, load]);

	const create = useCallback(
		async (data: RecordData) => {
			const isForm = data instanceof FormData;
			const res = await fetch(`/api/collections/${collection}`, {
				method: 'POST',
				credentials: 'include',
				headers: isForm ? undefined : { 'Content-Type': 'application/json' },
				body: isForm ? data : JSON.stringify(data),
			});
			const json = (await res.json()) as { item?: T; error?: string };
			if (!res.ok || !json.item) {
				throw new Error(json.error || 'Create failed');
			}
			const createdItem = json.item;
			setRecords((prev) => (prev.some((r) => r.id === createdItem.id) ? prev : [createdItem, ...prev]));
			setLastSyncedAt(Date.now());
			void load({ silent: true });
			return createdItem;
		},
		[collection, load],
	);

	const update = useCallback(
		async (id: string, data: RecordData) => {
			const isForm = data instanceof FormData;
			const res = await fetch(`/api/collections/${collection}/${id}`, {
				method: 'PATCH',
				credentials: 'include',
				headers: isForm ? undefined : { 'Content-Type': 'application/json' },
				body: isForm ? data : JSON.stringify(data),
			});
			const json = (await res.json()) as { item?: T; error?: string };
			if (!res.ok || !json.item) {
				throw new Error(json.error || 'Update failed');
			}
			const updatedItem = json.item;
			setRecords((prev) => prev.map((item) => (item.id === id ? updatedItem : item)));
			setLastSyncedAt(Date.now());
			void load({ silent: true });
			return updatedItem;
		},
		[collection, load],
	);

	const remove = useCallback(
		async (id: string) => {
			const res = await fetch(`/api/collections/${collection}/${id}`, {
				method: 'DELETE',
				credentials: 'include',
			});
			if (!res.ok) {
				const json = (await res.json().catch(() => ({}))) as { error?: string };
				throw new Error(json.error || 'Delete failed');
			}
			setRecords((prev) => prev.filter((item) => item.id !== id));
			setLastSyncedAt(Date.now());
		},
		[collection],
	);

	return {
		records,
		page,
		setPage,
		totalPages,
		totalItems,
		isLoading,
		error,
		wsStatus,
		lastSyncedAt,
		reload: load,
		create,
		update,
		remove,
	};
}

export default usePocketbaseRecords;
