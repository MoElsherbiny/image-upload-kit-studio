import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createImageUploader, createUploadHttpHandler } from 'img-upload-kit/server';
import { createStorageAdapter } from 'img-upload-kit/storage';

interface CapturedAsset {
  buffer: Buffer;
  contentType: string;
}


/**
 * Stateless Serverless Function (`POST /api/upload`) for Vercel deployments.
 * Runs real Sharp AVIF/WebP optimization, size-guarding, WebP LQIP, BlurHash & 4-edge color extraction,
 * returning the optimized binary inline so stateless deployments render instant same-origin Blob URLs.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const method = req.method || 'GET';
  if (method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  res.setHeader('Cache-Control', 'no-store');
  let latestCapture: CapturedAsset | null = null;

  const storage = createStorageAdapter({
    async upload({ bucket, path: filePath, data, contentType }) {
      const cleanPath = filePath.replace(/^\/+/, '');
      if (!latestCapture) {
        latestCapture = {
          buffer: Buffer.from(data),
          contentType,
        };
      }
      return {
        bucket,
        path: cleanPath,
        url: `/uploads/${bucket}/${cleanPath}`,
      };
    },
    async delete() {
      // Stateless ephemeral storage — client revokes Blob URL locally.
    },
    getPublicUrl(bucket, filePath) {
      return `/uploads/${bucket}/${filePath.replace(/^\/+/, '')}`;
    },
    async deleteByUrl() {
      return true;
    },
  });

  const uploader = createImageUploader({
    storage,
    defaultBucket: 'studio',
    includeBlurHash: true,
    concurrency: 2,
  });

  const httpHandler = createUploadHttpHandler({
    uploader,
    maxBodyBytes: 15 * 1024 * 1024,
    // The public demo can create temporary previews only.
    authorize: ({ action }) => action === 'upload',
    allowClientOverrides: {
      format: true,
      quality: true,
    },
    onError: (error, ctx) => {
      console.error(`[studio:upload:${ctx.action}]`, error);
    },
  });

  try {
    const rawUrl = req.url || '/api/upload';
    const host = req.headers.host || 'upload-kit.buildwithsherbo.com';
    const proto = req.headers['x-forwarded-proto'] === 'http' ? 'http' : 'https';
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (Array.isArray(v)) headers.set(k, v.join(', '));
      else if (typeof v === 'string') headers.set(k, v);
    }

    // Stream the incoming body so the SDK enforces maxBodyBytes during the read.
    const init: RequestInit & { duplex: 'half' } = {
      method: req.method, headers, duplex: 'half',
      body: req.method === 'POST' ? Readable.toWeb(req) as ReadableStream<Uint8Array> : undefined,
    };
    const webReq = new Request(`${proto}://${host}${rawUrl}`, init);

    const webRes = await httpHandler.POST(webReq);
    res.statusCode = webRes.status;
    res.setHeader('Content-Type', 'application/json');

    if (webRes.ok && latestCapture) {
      const payload = (await webRes.json()) as Record<string, unknown>;
      const captured: CapturedAsset = latestCapture;
      res.end(
        JSON.stringify({
          ...payload,
          inlineBase64: captured.buffer.toString('base64'),
          mimeType: captured.contentType,
        }),
      );
      return;
    }

    const text = await webRes.text();
    res.end(text);
  } catch (err) {
    console.error('[studio:api/upload]', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
}
