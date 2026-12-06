/*
 * Best-effort forward of a website lead to the URL in WEBHOOK_URL.
 *
 * Set WEBHOOK_URL in the Netlify dashboard (Site configuration >
 * Environment variables). Do not commit the URL. Leave the variable
 * unset until a new URL is pasted there. If it is unset, this function
 * returns 204 and posts nowhere.
 *
 * The browser posts here from assets/lead-form.js. Netlify Forms remains
 * the system of record; a forward failure must never lose a lead.
 */

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: "POST" },
    });
  }

  const hook = process.env.WEBHOOK_URL;
  if (!hook) {
    return new Response(null, { status: 204 });
  }

  const body = await req.text();
  try {
    await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
  } catch (err) {
    console.error("lead hook forward failed:", err && err.message ? err.message : err);
  }

  return new Response(null, { status: 204 });
};
