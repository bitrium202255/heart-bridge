export async function onRequestPost({ request, env }) {
  const reply = (data, status = 200) =>
    Response.json(data, {
      status,
      headers: { "Cache-Control": "no-store" }
    });

  try {
    const { accessToken } = await request.json();

    if (typeof accessToken !== "string" || !accessToken.trim()) {
      return reply({ error: "Missing access token" }, 400);
    }

    const response = await fetch(
      "https://api.minepi.com/v2/me",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    if (!response.ok) {
      return reply(
        { error: "Pi verification failed" },
        response.status === 401 ? 401 : 502
      );
    }

    const user = await response.json();

    if (!user.uid || !user.username) {
      return reply({ error: "Invalid Pi user" }, 401);
    }

    await env.DB.prepare(`
      INSERT INTO users (uid, username)
      VALUES (?, ?)
      ON CONFLICT(uid) DO UPDATE SET
        username = excluded.username,
        updated_at = CURRENT_TIMESTAMP
    `).bind(user.uid, user.username).run();

    return reply({
      success: true,
      uid: user.uid,
      username: user.username
    });

  } catch {
    return reply({ error: "Authentication or database error" }, 500);
  }
}
