const BLOCKED_UA_PATTERNS = [
  "micromessenger",
  "wechat",
  "wxwork",
  "qq/",
  "qqtheme",
  "qqbrowser",
  "mqqbrowser",
  "tim/",
  "qzone",
  "tencenttraveler",
  "qqdownload",
  "txwebview",
  "tbs/",
];

function isBlockedUserAgent(ua) {
  if (!ua) return false;
  const lower = ua.toLowerCase();
  return BLOCKED_UA_PATTERNS.some((pattern) => lower.includes(pattern));
}

export default {
  async fetch(request, env) {
    const ua = request.headers.get("user-agent") || "";
    if (isBlockedUserAgent(ua)) {
      return new Response("Forbidden", {
        status: 403,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          Vary: "User-Agent",
        },
      });
    }

    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    if (!headers.get("Vary")?.toLowerCase().includes("user-agent")) {
      headers.append("Vary", "User-Agent");
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
