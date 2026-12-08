export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    console.log(`${request.method} ${url.pathname}`);

    if (url.pathname === "/" || url.pathname === "/health") {
      if (request.method !== "GET") {
        return Response.json(
          { error: "Method not allowed" },
          { status: 405, headers: { Allow: "GET" } }
        );
      }

      if (url.pathname === "/health") {
        return Response.json({ status: "ok", version: "v2" });
      }

      return new Response("Hello from Yi's Worker!");
    }
    if (url.pathname === "/tickets") {
      if (request.method !== "GET") {
        return Response.json(
          { error: "Method not allowed" },
          { status: 405, headers: { Allow: "GET" } }
        );
      }

      const { results } = await env.support_tickets
        .prepare("SELECT id, title, status FROM tickets ORDER BY id")
        .all();

      return Response.json({ tickets: results });
  }
    return Response.json({ error: "Not found" }, { status: 404 });
  }
};