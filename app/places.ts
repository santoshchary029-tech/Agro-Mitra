import { get, store } from "./farm";
export function numericPlace(s: string) {
  return !s.trim() || /\d/.test(s) && /^\s*[-+\d.°º,\sNSEW]+$/i.test(s);
}
export function coordinates(lat: number, lon: number) {
  return (
    Math.abs(lat).toFixed(4) +
    "° " +
    (lat < 0 ? "S" : "N") +
    " · " +
    Math.abs(lon).toFixed(4) +
    "° " +
    (lon < 0 ? "W" : "E")
  );
}
type Region = {
  states: Record<string, string>;
  items: [number, number, string, string, number][];
};
async function tile(key: string, lat: number, lon: number, max: number) {
  const r = await fetch("/places/" + key + ".bin", {
    signal: AbortSignal.timeout(9500),
  });
  if (!r.ok || !r.body) return "";
  const raw = new Uint8Array(await r.arrayBuffer());
  const stream = new Blob([raw]).stream();
  const { states, items }: Region = await new Response(
    raw[0] === 31
      ? stream.pipeThrough(new DecompressionStream("gzip"))
      : stream,
  ).json();
  let best = Infinity,
    name = "";
  const factor = Math.cos((lat * Math.PI) / 180);
  for (const [y, x, city, region, pop] of items) {
    const km = 111.2 * Math.hypot(lat - y / 10000, (lon - x / 10000) * factor);
    if (km > max) continue;
    // Prefer a city centre over a small neighbourhood inside that city.
    const score = (km + 0.35) / (pop >= 6 ? 5 : pop >= 5 ? 2.3 : 1);
    if (score < best) {
      best = score;
      name = [city, states[region]].filter(Boolean).join(", ");
    }
  }
  return name;
}
export async function nearest(lat: number, lon: number) {
  const key = "ag-name-" + lat.toFixed(4) + "," + lon.toFixed(4);
  const saved = get(key);
  if (typeof saved === "string" && saved) return saved;
  let name = "";
  if (lat >= 6 && lat < 38 && lon >= 67 && lon < 98) {
    try {
      name = await tile(
        Math.floor(lat / 3) + "-" + Math.floor(lon / 3),
        lat,
        lon,
        22,
      );
    } catch {}
  }
  if (!name)
    try {
      name = await tile(
        "world-" + Math.floor(lat / 30) + "-" + Math.floor(lon / 45),
        lat,
        lon,
        80,
      );
    } catch {}
  if (name) store(key, name);
  return name;
}
