export default async function handler(req, res) {
  const sheetId = "11tZmB2rW0udWs4-X7QxmxGKTtvQ1aN14";
  const urls = [
    `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`,
    `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=Academic%20Calendar`,
  ];

  for (const url of urls) {
    try {
      const upstream = await fetch(url, { cache: "no-store" });
      if (!upstream.ok) continue;

      const text = await upstream.text();
      const header = text.replace(/^\uFEFF/, "").trim().split(/\r?\n/)[0] || "";
      if (!/^start\s*,\s*end\s*,\s*title/i.test(header)) continue;

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Cache-Control", "no-store, max-age=0");
      return res.status(200).send(text);
    } catch {
      /* try next source */
    }
  }

  return res.status(502).json({ error: "Failed to fetch spreadsheet" });
}
