export type CollectionAction = 'created' | 'updated' | 'deleted';

export interface CollectionEventPayload {
	type: 'collection_event';
	collection: string;
	action: CollectionAction;
	record: Record<string, unknown>;
	timestamp: number;
}

declare global {
	// eslint-disable-next-line no-var
	var __realtimeBroadcast: ((roomId: string, payload: Record<string, unknown>) => void) | undefined;
}

export function broadcastCollectionEvent(
	collection: string,
	action: CollectionAction,
	record: Record<string, unknown>,
	roomId = 'marketplace',
) {
	if (typeof globalThis.__realtimeBroadcast === 'function') {
		const payload: CollectionEventPayload = {
			type: 'collection_event',
			collection,
			action,
			record,
			timestamp: Date.now(),
		};
		globalThis.__realtimeBroadcast(roomId, payload as unknown as Record<string, unknown>);
	}
}
