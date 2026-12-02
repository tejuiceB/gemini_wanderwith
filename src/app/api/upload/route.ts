import { NextRequest, NextResponse } from 'next/server';

/**
 * Server-side media upload relay.
 *
 * The backend issues an S3 **POST policy** upload (`{ url, fields }`), not a
 * presigned PUT. The browser cannot post it directly because the bucket has no
 * CORS rule for the web origin (Flutter is native, so it is unaffected).
 *
 * This route forwards the already-assembled multipart body to S3 unchanged.
 * No AWS credentials live here — the policy and signature are minted by the
 * backend for the authenticated user and expire in ~5 minutes.
 */
export async function POST(request: NextRequest) {
  const uploadUrl = request.headers.get('x-upload-url');
  if (!uploadUrl) {
    return NextResponse.json({ error: 'Missing x-upload-url header.' }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(uploadUrl);
  } catch {
    return NextResponse.json({ error: 'Malformed upload URL.' }, { status: 400 });
  }
  if (!/\.amazonaws\.com$/.test(target.hostname)) {
    return NextResponse.json({ error: 'Upload URL host is not permitted.' }, { status: 400 });
  }

  const contentType = request.headers.get('content-type');
  if (!contentType?.includes('multipart/form-data')) {
    return NextResponse.json({ error: 'Expected a multipart/form-data body.' }, { status: 400 });
  }

  // Forward the raw multipart body so the boundary and field order are preserved.
  const body = await request.arrayBuffer();
  const res = await fetch(target.toString(), {
    method: 'POST',
    body,
    headers: { 'Content-Type': contentType },
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: 'Upload failed.', status: res.status, detail: (await res.text()).slice(0, 400) },
      { status: res.status },
    );
  }
  return NextResponse.json({ ok: true });
}
