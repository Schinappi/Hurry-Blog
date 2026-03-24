export { renderers } from '../../renderers.mjs';

const BACKEND = "http://localhost:3001/api";
const ALL = async ({ request, params }) => {
  const path = params.path || "";
  const url = new URL(request.url);
  const queryString = url.search;
  const backendUrl = path ? `${BACKEND}/${path}${queryString}` : `${BACKEND}${queryString}`;
  try {
    const headers = {};
    for (const [key, value] of request.headers.entries()) {
      if (key.toLowerCase() !== "host" && key.toLowerCase() !== "content-length") {
        headers[key] = value;
      }
    }
    let body = null;
    const contentType = request.headers.get("content-type");
    if (contentType?.includes("application/json")) {
      const arrayBuffer = await request.arrayBuffer();
      body = new TextDecoder().decode(arrayBuffer);
    }
    const response = await fetch(backendUrl, {
      method: request.method,
      headers,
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
