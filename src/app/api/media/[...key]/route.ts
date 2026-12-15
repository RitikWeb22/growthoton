import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

const MIME_BY_EXT: Record<string, string> = {
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.gif': 'image/gif',
	'.svg': 'image/svg+xml',
	'.avif': 'image/avif',
};

let client: S3Client | null = null;

function isS3Configured(): boolean {
	return Boolean(
		process.env.S3_BUCKET &&
			process.env.S3_REGION &&
			process.env.S3_ACCESS_KEY_ID &&
			process.env.S3_SECRET_ACCESS_KEY,
	);
}

function getS3Client(): S3Client {
	if (!client) {
		client = new S3Client({
			region: process.env.S3_REGION || 'us-east-1',
			endpoint: process.env.S3_ENDPOINT || undefined,
			credentials: {
				accessKeyId: process.env.S3_ACCESS_KEY_ID!,
				secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
			},
		});
	}
	return client;
}

export async function GET(
	_req: Request,
	context: { params: Promise<{ key: string[] }> },
) {
	const { key } = await context.params;
	const segments = Array.isArray(key) ? key : [];
	const objectKey = segments.join('/');

	if (!objectKey.startsWith('uploads/') || objectKey.includes('..') || objectKey.includes('\\')) {
		return NextResponse.json({ error: 'Invalid media key' }, { status: 400 });
	}

	const ext = path.extname(objectKey).toLowerCase();
	const fallbackType = MIME_BY_EXT[ext] || 'application/octet-stream';

	if (isS3Configured()) {
		try {
			const res = await getS3Client().send(
				new GetObjectCommand({
					Bucket: process.env.S3_BUCKET!,
					Key: objectKey,
				}),
			);
			const bytes = await res.Body?.transformToByteArray();
			if (!bytes) {
				return NextResponse.json({ error: 'Media not found' }, { status: 404 });
			}
			return new NextResponse(Buffer.from(bytes), {
				status: 200,
				headers: {
					'Content-Type': res.ContentType || fallbackType,
					'Cache-Control': 'public, max-age=31536000, immutable',
				},
			});
		} catch {
			return NextResponse.json({ error: 'Media not found' }, { status: 404 });
		}
	}

	try {
		const localPath = path.join(process.cwd(), 'public', objectKey);
		const bytes = await readFile(localPath);
		return new NextResponse(bytes, {
			status: 200,
			headers: {
				'Content-Type': fallbackType,
				'Cache-Control': 'public, max-age=31536000, immutable',
			},
		});
	} catch {
		return NextResponse.json({ error: 'Media not found' }, { status: 404 });
	}
}
