import { createServer } from 'node:http';
import { parse } from 'node:url';
import next from 'next';
import { WebSocketServer } from 'ws';

const dev = !process.argv.includes('--prod') && process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || 'localhost';
const port = Number(process.env.PORT || 3000);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

/** @type {Map<string, Set<import('ws').WebSocket>>} */
const rooms = new Map();

function addToRoom(roomId, ws) {
	let set = rooms.get(roomId);
	if (!set) {
		set = new Set();
		rooms.set(roomId, set);
	}
	set.add(ws);
}

function removeFromRoom(roomId, ws) {
	const set = rooms.get(roomId);
	if (!set) return;
	set.delete(ws);
	if (set.size === 0) {
		rooms.delete(roomId);
	}
}

globalThis.__realtimeBroadcast = (roomId, payload) => {
	const set = rooms.get(roomId);
	if (!set || set.size === 0) return;
	const raw = JSON.stringify(payload);
	for (const client of set) {
		if (client.readyState === 1) {
			client.send(raw);
		}
	}
};

app.prepare().then(() => {
	const server = createServer((req, res) => {
		const parsedUrl = parse(req.url || '/', true);
		void handle(req, res, parsedUrl);
	});

	const wss = new WebSocketServer({ noServer: true });

	wss.on('connection', (ws, req) => {
		const parsedUrl = parse(req.url || '/ws', true);
		const roomId = String(parsedUrl.query?.room || 'marketplace');
		const clientId = Math.random().toString(36).slice(2, 10);

		addToRoom(roomId, ws);
		ws.send(JSON.stringify({ type: 'welcome', clientId, roomId }));

		ws.on('message', (data) => {
			try {
				const msg = JSON.parse(String(data));
				const set = rooms.get(roomId);
				if (!set) return;
				const relay = JSON.stringify({ ...msg, from: clientId });
				for (const client of set) {
					if (client !== ws && client.readyState === 1) {
						client.send(relay);
					}
				}
			} catch {
				// Ignore malformed JSON frames
			}
		});

		ws.on('close', () => {
			removeFromRoom(roomId, ws);
		});
	});

	server.on('upgrade', (req, socket, head) => {
		const { pathname } = parse(req.url || '/', true);
		if (pathname === '/ws') {
			wss.handleUpgrade(req, socket, head, (ws) => {
				wss.emit('connection', ws, req);
			});
		}
		// Let Next.js handle /_next/webpack-hmr and other upgrades
	});

	server.listen(port, hostname, () => {
		console.log(`> Ready on http://${hostname}:${port} (WebSocket /ws active)`);
	});
});
