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
      if (request.method === "GET") {
        const { results } = await env.support_tickets
          .prepare("SELECT id, title, status FROM tickets ORDER BY id")
          .all();

        return Response.json({ tickets: results });
      }

      if (request.method === "POST") {
        let body;

        try {
          body = await request.json();
        } catch {
          return Response.json(
            { error: "Invalid JSON" },
            { status: 400 }
          );
        }

        if (
          typeof body?.title !== "string" ||
          body.title.trim().length === 0
        ) {
          return Response.json(
            { error: "Title is required" },
            { status: 400 }
          );
        }

        const title = body.title.trim();

        const result = await env.support_tickets
          .prepare("INSERT INTO tickets (title) VALUES (?)")
          .bind(title)
          .run();

        return Response.json(
          {
            ticket: {
              id: result.meta.last_row_id,
              title,
              status: "open"
            }
          },
          { status: 201 }
        );
      }

      return Response.json(
        { error: "Method not allowed" },
        { status: 405, headers: { Allow: "GET, POST" } }
      );
    }

    const ticketMatch = url.pathname.match(/^\/tickets\/([1-9]\d*)$/);

    if (ticketMatch) {
      if (request.method !== "GET") {
        return Response.json(
          { error: "Method not allowed" },
          { status: 405, headers: { Allow: "GET" } }
        );
      }

      const id = ticketMatch[1];

      const ticket = await env.support_tickets
        .prepare("SELECT id, title, status FROM tickets WHERE id = ?")
        .bind(id)
        .first();

      if (!ticket) {
        return Response.json(
          { error: "Ticket not found" },
          { status: 404 }
        );
      }

      return Response.json({ ticket });
    }

    if (url.pathname === "/attachments/sample.txt") {
      const key = "sample.txt";

      if (request.method === "PUT") {
        await env.ATTACHMENTS.put(key, await request.text());
        return Response.json({ key }, { status: 200 });
      }

      if (request.method === "GET") {
        const file = await env.ATTACHMENTS.get(key);

        if (!file) {
          return Response.json({ error: "File not found" }, { status: 404 });
        }

        return new Response(file.body, {
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }

      return Response.json(
        { error: "Method not allowed" },
        { status: 405, headers: { Allow: "GET, PUT" } }
      );
    }
    return Response.json({ error: "Not found" }, { status: 404 });
  }
};