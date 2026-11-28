// api/archive-scan.js
export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Method Not Allowed" }),
    };
  }

  const wpUrl =
    process.env.SCAN_KMUCHA_WP_URL ||
    "https://s1.kmucha.pl/wp-json/scan-kmucha/v1/reports";
  const wpKey = process.env.SCAN_KMUCHA_WP_KEY;

  if (!wpKey) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Missing SCAN_KMUCHA_WP_KEY env variable" }),
    };
  }

  try {
    const incoming = JSON.parse(event.body || "{}");
    if (!incoming.target_url || !incoming.report) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Missing target_url or report" }),
      };
    }

    const response = await fetch(wpUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Scan-Key": wpKey,
        "User-Agent": "SCAN-KMucha-Netlify/1.0",
      },
      body: JSON.stringify({
        api_key: wpKey,
        scan_id: incoming.scan_id || "",
        target_url: incoming.target_url,
        target_ip: incoming.target_ip || "",
        score: incoming.score || "",
        grade: incoming.grade || "",
        report: incoming.report,
      }),
    });

    const text = await response.text();
    return {
      statusCode: response.status,
      headers: { "Content-Type": "application/json" },
      body: text,
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        error: "WordPress archive sync failed",
        details: err instanceof Error ? err.message : String(err),
      }),
    };
  }
};