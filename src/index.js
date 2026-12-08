export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        status: "ok",
        version: "v2"
      });;
    }

    return new Response("Hello from Yi's Worker!");
  }
};
