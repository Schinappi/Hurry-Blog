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
    const headers: Record<string, string> = {};
    for (const [key, value] of request.headers.entries()) {
      if (key.toLowerCase() !== 'host' && key.toLowerCase() !== 'content-length') {
        headers[key] = value;
      }
    }

    let body: string | null = null;
    const contentType = request.headers.get('content-type');
    if (contentType?.includes('application/json')) {
      const arrayBuffer = await request.arrayBuffer();
      body = new TextDecoder().decode(arrayBuffer);
    }

    const response = await fetch(backendUrl, {
      method: request.method,
      headers,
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
