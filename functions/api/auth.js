export async function onRequestPost({ request }) {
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
      return reply({ error: "Pi verification failed" },
        response.status === 401 ? 401 : 502);
    }

    const user = await response.json();

    if (!user.uid || !user.username) {
      return reply({ error: "Invalid Pi user" }, 401);
    }

    return reply({
      success: true,
      uid: user.uid,
      username: user.username
    });

  } catch {
    return reply({ error: "Authentication error" }, 500);
  }
}
