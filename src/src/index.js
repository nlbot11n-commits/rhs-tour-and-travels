
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Check the D1 database connection
    if (url.pathname === "/api/health") {
      try {
        const result = await env.DB
          .prepare("SELECT 1 AS ok")
          .first();

        return Response.json({
          success: true,
          database: result?.ok === 1
        });
      } catch (error) {
        return Response.json({
          success: false,
          error: "Database connection failed"
        }, { status: 500 });
      }
    }

    // Serve the website's static files
    return env.ASSETS.fetch(request);
  }
};
