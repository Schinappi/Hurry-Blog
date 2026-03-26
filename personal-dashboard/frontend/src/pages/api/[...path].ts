import type { APIRoute } from 'astro';

const BACKEND = 'http://localhost:3001/api';

export const ALL: APIRoute = async ({ request, params }) => {
  const path = params.path || '';
  const url = new URL(request.url);
  const queryString = url.search;

  const backendUrl = path
    ? `${BACKEND}/${path}${queryString}`
    : `${BACKEND}${queryString}`;

  try {
    // Build clean headers - don't copy from original request to avoid duplicates
    const contentType = request.headers.get('content-type') || 'application/json';
    const accept = request.headers.get('accept') || 'application/json';

    // Read body
    let body: ArrayBuffer | null = null;
    const buffer = await request.arrayBuffer();
    if (buffer.byteLength > 0) {
      body = buffer;
      console.log(`[Proxy] Forwarding ${request.method} to ${backendUrl}, body length: ${buffer.byteLength}`);
    } else {
      console.log(`[Proxy] Forwarding ${request.method} to ${backendUrl}, NO BODY`);
    }

    const fetchHeaders: Record<string, string> = {
      'Content-Type': contentType,
      'Accept': accept,
      'Content-Length': buffer.byteLength.toString()
    };

    console.log(`[Proxy] ${request.method} ${url.pathname} -> ${backendUrl}`);

    const response = await fetch(backendUrl, {
      method: request.method,
      headers: fetchHeaders,
      body,
    });

    // Stream the response directly without re-serializing
    return new Response(response.body, {
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Backend unavailable', details: String(error) }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
