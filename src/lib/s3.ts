import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif']);

let s3Client: S3Client | null = null;

function isS3Configured(): boolean {
	return Boolean(
		process.env.S3_BUCKET &&
			process.env.S3_REGION &&
			process.env.S3_ACCESS_KEY_ID &&
			process.env.S3_SECRET_ACCESS_KEY,
	);
}

function getS3Client(): S3Client {
	if (!s3Client) {
		s3Client = new S3Client({
			region: process.env.S3_REGION || 'us-east-1',
			endpoint: process.env.S3_ENDPOINT || undefined,
			credentials: {
				accessKeyId: process.env.S3_ACCESS_KEY_ID!,
				secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
			},
		});
	}
	return s3Client;
}

function buildPublicS3Url(key: string): string {
	const bucket = process.env.S3_BUCKET!;
	const region = process.env.S3_REGION || 'us-east-1';
	const endpoint = process.env.S3_ENDPOINT || `https://s3.${region}.amazonaws.com`;
	const cleanEndpoint = endpoint.replace(/\/+$/, '');
	if (cleanEndpoint.includes('amazonaws.com')) {
		return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
	}
	return `${cleanEndpoint}/${bucket}/${key}`;
}

export async function uploadFileToStorage(file: File): Promise<string> {
	if (file.size > MAX_UPLOAD_BYTES) {
		throw new Error(`File "${file.name}" exceeds the 8 MB limit.`);
	}

	const rawExt = path.extname(file.name || '.jpg').toLowerCase() || '.jpg';
	const ext = ALLOWED_IMAGE_EXTS.has(rawExt) ? rawExt : '.jpg';
	const bytes = Buffer.from(await file.arrayBuffer());
	const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;

	if (isS3Configured()) {
		const key = `uploads/${safeName}`;
		const client = getS3Client();
		await client.send(
			new PutObjectCommand({
				Bucket: process.env.S3_BUCKET!,
				Key: key,
				Body: bytes,
				ContentType: file.type || 'image/jpeg',
			}),
		);
		return buildPublicS3Url(key);
	}

	const uploadDir = path.join(process.cwd(), 'public', 'uploads');
	await mkdir(uploadDir, { recursive: true });
	await writeFile(path.join(uploadDir, safeName), bytes);
	return `/uploads/${safeName}`;
}
