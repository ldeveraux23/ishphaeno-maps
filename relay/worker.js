// almanac-relay: hands the almanac's online games short-lived Cloudflare TURN (relay) credentials.
// Secrets to set on the Worker: TURN_KEY_ID and TURN_KEY_API_TOKEN (from Realtime > TURN Server).
const SITE = "https://ldeveraux23.github.io";
export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const ok = origin === SITE || origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1");
    const h = { "Access-Control-Allow-Origin": ok ? origin : SITE, "Content-Type": "application/json", "Cache-Control": "no-store" };
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ttl: 86400 }),
    });
    if (!r.ok) return new Response("[]", { status: 502, headers: h });
    const j = await r.json();
    let s = j.iceServers || [];
    if (!Array.isArray(s)) s = [s];
    return new Response(JSON.stringify(s), { headers: h });
  },
};
