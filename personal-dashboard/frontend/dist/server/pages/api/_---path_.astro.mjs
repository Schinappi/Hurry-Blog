export { renderers } from '../../renderers.mjs';

const BACKEND = "http://localhost:3001/api";
const ALL = async ({ request, params }) => {
  const path = params.path || "";
  const url = new URL(request.url);
  const queryString = url.search;
  const backendUrl = path ? `${BACKEND}/${path}${queryString}` : `${BACKEND}${queryString}`;
  try {
    const contentType = request.headers.get("content-type") || "application/json";
    const accept = request.headers.get("accept") || "application/json";
    let body = null;
    const buffer = await request.arrayBuffer();
    if (buffer.byteLength > 0) {
      body = buffer;
      console.log(`[Proxy] Forwarding ${request.method} to ${backendUrl}, body length: ${buffer.byteLength}`);
    } else {
      console.log(`[Proxy] Forwarding ${request.method} to ${backendUrl}, NO BODY`);
    }
    const fetchHeaders = {
      "Content-Type": contentType,
      "Accept": accept,
      "Content-Length": buffer.byteLength.toString()
    };
    console.log(`[Proxy] ${request.method} ${url.pathname} -> ${backendUrl}`);
    const response = await fetch(backendUrl, {
      method: request.method,
      headers: fetchHeaders,
      body
    });
    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Backend unavailable", details: String(error) }), {
      status: 502,
      headers: { "Content-Type": "application/json" }
    });
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  ALL
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
