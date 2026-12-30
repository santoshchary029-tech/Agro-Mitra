import labels from "./labels.json";
import English from "./English.json";
import Telugu from "./Telugu.json";
import Hindi from "./Hindi.json";
import Tamil from "./Tamil.json";
import Kannada from "./Kannada.json";
import Malayalam from "./Malayalam.json";
import Marathi from "./Marathi.json";
import Bengali from "./Bengali.json";
import Gujarati from "./Gujarati.json";
import Punjabi from "./Punjabi.json";
import Odia from "./Odia.json";
import Assamese from "./Assamese.json";
export const languages: Record<
  string,
  [string, string, Record<string, string>]
> = {
  English: ["English", "en-IN", English],
  Telugu: ["తెలుగు", "te-IN", Telugu],
  Hindi: ["हिन्दी", "hi-IN", Hindi],
  Tamil: ["தமிழ்", "ta-IN", Tamil],
  Kannada: ["ಕನ್ನಡ", "kn-IN", Kannada],
  Malayalam: ["മലയാളം", "ml-IN", Malayalam],
  Marathi: ["मराठी", "mr-IN", Marathi],
  Bengali: ["বাংলা", "bn-IN", Bengali],
  Gujarati: ["ગુજરાતી", "gu-IN", Gujarati],
  Punjabi: ["ਪੰਜਾਬੀ", "pa-IN", Punjabi],
  Odia: ["ଓଡ଼ିଆ", "or-IN", Odia],
  Assamese: ["অসমীয়া", "as-IN", Assamese],
};
export type Entry = {
  id: string;
  kind: string;
  title: string;
  date: string;
  detail: string;
  done?: boolean;
  amount?: number;
  thumb?: string;
};
export type Farm = {
  id: string;
  name: string;
  place: string;
  lat: number;
  lon: number;
  area: string;
  crop: string;
  soil: string;
  water: string;
  items: Entry[];
};
export type Book = {
  name: string;
  active: string;
  stars: string[];
  farms: Farm[];
};
export const initial: Book = {
  name: "",
  active: "1",
  stars: [],
  farms: [
    {
      id: "1",
      name: "My farm",
      place: "Pune, Maharashtra",
      lat: 18.52,
      lon: 73.8567,
      area: "",
      crop: "",
      soil: "",
      water: "",
      items: [],
    },
  ],
};
export const uid = () => crypto.randomUUID();
export const get = (id: string) => {
  try {
    return JSON.parse(localStorage.getItem(id) || "null");
  } catch {
    return null;
  }
};
export function store(id: string, data: unknown) {
  try {
    localStorage.setItem(id, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
let memoryToken = "";
export function deviceKey() {
  const deviceName = "ag-device" + (get("ag-person") || "");
  const current = get(deviceName);
  if (typeof current === "string" && /^[0-9a-f]{64}$/.test(current))
    return current;
  if (!memoryToken) {
    memoryToken = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
    store(deviceName, memoryToken);
  }
  return memoryToken;
}
export async function api(route: string, body?: unknown, signal?: AbortSignal) {
  const headers: Record<string, string> = {};
  if (route === "ai" || route === "book")
    headers["X-Agro-Device"] = deviceKey();
  const r = await fetch(
    "/api/" + route,
    body
      ? {
          method: "POST",
          signal,
          headers: { ...headers, "content-type": "application/json" },
          body: JSON.stringify(body),
        }
      : { headers, cache: "no-store" },
  );
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("Could not connect. Check your internet connection and retry.");
  const d: any = await r.json();
  if (!r.ok) throw Error(d.error || "Request failed.");
  return d;
}
export const schemes = [
  [
    "PM-KISAN",
    "Income support",
    "Landholding farming families can check registration and payment status. Exclusions apply. Verify land records and e-KYC on the portal.",
    "https://pmkisan.gov.in/",
  ],
  [
    "PMFBY",
    "Crop insurance",
    "Check whether your crop and area are notified this season. Use the premium calculator and confirm the enrolment window with your state.",
    "https://pmfby.gov.in/",
  ],
  [
    "Soil Health Card",
    "Soil testing",
    "Find a soil testing laboratory and check whether your soil health report is available. Keep your sample ID ready.",
    "https://soilhealth.dac.gov.in/",
  ],
  [
    "PM-KUSUM",
    "Solar irrigation",
    "Review solar pump and grid-connected agriculture options. Check your state agency for current allocations and application windows.",
    "https://pmkusum.mnre.gov.in/",
  ],
  [
    "PMKSY",
    "Irrigation",
    "Explore irrigation and water management programmes. Ask the district agriculture office about local coverage and documentation.",
    "https://pmksy.gov.in/",
  ],
  [
    "Kisan Credit Card",
    "Farm credit",
    "Ask a participating bank about seasonal working capital. Confirm documents, repayment terms and applicable interest with the bank.",
    "https://rules.myscheme.gov.in/en/check-eligibility/kcc",
  ],
  [
    "MahaDBT Farmer",
    "Maharashtra",
    "Farmers in Maharashtra can check farm equipment and irrigation programmes. Check whether the relevant application window is open.",
    "https://mahadbt.maharashtra.gov.in/farmer/Agrilogin/Agrilogin",
  ],
];
export const crops: [string, string, number, number, number, string][] = [
  [
    "Groundnut",
    "Kharif",
    1,
    6,
    7.5,
    "Choose well-drained, loose soil and check drainage before sowing.",
  ],
  [
    "Finger millet",
    "Kharif",
    1,
    5,
    8.2,
    "Check establishment moisture even on rainfed land.",
  ],
  [
    "Rice",
    "Kharif",
    3,
    5.5,
    7.5,
    "Confirm reliable water and field levelling for transplanted rice.",
  ],
  [
    "Maize",
    "Kharif / Rabi",
    2,
    5.5,
    7.5,
    "Avoid waterlogging and plan irrigation around flowering.",
  ],
  [
    "Chickpea",
    "Rabi",
    1,
    6,
    8,
    "Consider residual soil moisture and avoid poorly drained fields.",
  ],
  [
    "Wheat",
    "Rabi",
    2,
    6,
    7.5,
    "Check local cool-season sowing windows and irrigation access.",
  ],
  [
    "Mung bean",
    "Kharif / Summer",
    1,
    6,
    7.5,
    "Choose a short-duration variety suited to the local season.",
  ],
  [
    "Tomato",
    "Summer / Rabi",
    2,
    6,
    7,
    "Maintain uniform soil moisture. Check local heat risk before transplanting.",
  ],
];
export function match(season: string, water: number, ph: number) {
  return crops
    .filter(
      (c) => c[1].includes(season) && water >= c[2] && ph >= c[3] && ph <= c[4],
    )
    .sort((a, b) => b[2] - a[2])
    .slice(0, 3);
}
export const bounds = [
  [240, 480],
  [11, 22],
  [110, 280],
];
export const rank = (v: number, i: number) =>
  v < bounds[i][0] ? "Low" : v > bounds[i][1] ? "High" : "Medium";
export function condition(c: number) {
  return c === 0
    ? "Clear sky"
    : c < 3
      ? "Partly cloudy"
      : c === 3
        ? "Cloudy"
        : c < 50
          ? "Fog"
          : c < 60
            ? "Drizzle"
            : c < 70
              ? "Rain"
              : c < 80
                ? "Snow"
                : c < 85
                  ? "Showers"
                  : c < 90
                    ? "Snow"
                    : "Thunderstorms";
}
export function advisory(d: any) {
  const a = [];
  if (d.temperature_2m_min[0] <= 2)
    a.push("Near-freezing temperatures possible. Check local frost warnings.");
  if (d.temperature_2m_max[0] >= 36)
    a.push(
      "Heat risk. Check for midday stress and inspect root-zone moisture early.",
    );
  if (d.precipitation_sum[0] >= 20)
    a.push(
      "Heavy rain possible. Inspect drains and postpone field work on saturated soil.",
    );
  if (d.wind_speed_10m_max[0] > 20)
    a.push("Gusty conditions possible. Check drift risk before any spraying.");
  if (d.precipitation_sum.every((n: number) => n !== null && n < 1))
    a.push(
      "Dry week forecast. Check water reserves and seedbed moisture before sowing.",
    );
  a.push(
    d.precipitation_probability_max[0] >= 55
      ? "Rain is possible. Check the forecast before watering or applying fertilizer."
      : "Check soil moisture before irrigating.",
  );
  return a;
}
export async function readFile(file: File, size = 1250): Promise<string> {
  if (file.size > 16000000) throw Error("Choose a file under 16 MB.");
  if (file.type === "application/pdf") {
    if (file.size > 3000000) throw Error("Choose a PDF under 3 MB.");
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }
  if (!file.type.startsWith("image/")) throw Error("Choose a photo.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height)),
    canvas = document.createElement("canvas");
  canvas.width = bitmap.width * scale;
  canvas.height = bitmap.height * scale;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", size < 200 ? 0.65 : 0.85);
}
export const model =
  "https://huggingface.co/onnx-community/mobilenet_v2_1.0_224-plant-disease-identification-ONNX";
let session: any;
export async function classify(src: string, t: (s: string) => string) {
  const w = window as any;
  const cdn = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
  if (!w.ort)
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = cdn + "ort.wasm.min.js";
      script.onload = resolve;
      script.onerror = () =>
        reject(
          Error(
            "Cannot load the local inference engine. Connect once to download.",
          ),
        );
      document.head.appendChild(script);
    });
  const ort = w.ort;
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = cdn;
  if (!session) {
    const r = await fetch(
      model +
        "/resolve/95110a1ffcc188d1b5a36524d52e303e40c2403d/onnx/model.onnx",
    );
    if (!r.ok) throw Error("Leaf model unavailable. Try online analysis.");
    session = await ort.InferenceSession.create(await r.arrayBuffer(), {
      executionProviders: ["wasm"],
    });
  }
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 224;
  const ctx = canvas.getContext("2d")!;
  const width = (Math.min(image.width, image.height) * 224) / 256;
  ctx.drawImage(
    image,
    (image.width - width) / 2,
    (image.height - width) / 2,
    width,
    width,
    0,
    0,
    224,
    224,
  );
  const pixels = ctx.getImageData(0, 0, 224, 224).data,
    N = 224 * 224,
    input = new Float32Array(3 * N);
  for (let i = 0; i < N; i++)
    for (let j = 0; j < 3; j++)
      input[j * N + i] = pixels[i * 4 + j] / 127.5 - 1;
  const output = await session.run({
    [session.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, 224, 224]),
  });
  const logits = Array.from(output[session.outputNames[0]].data) as number[],
    max = Math.max(...logits),
    idx = logits.indexOf(max);
  const score = 1 / logits.reduce((s, v) => s + Math.exp(v - max), 0);
  return (
    "MobileNetV2 · PlantVillage (" +
    t("38 classes") +
    ")\n\n" +
    t("Closest label") +
    " · " +
    t(Object.values(labels)[idx]) +
    "\n" +
    t("Model score") +
    " · " +
    (score * 100).toFixed(1) +
    "%\n\n" +
    t(
      "This classifier always selects a label, even for unsupported crops and non-leaf images. The score is not a probability of disease. Verify the plant and symptoms with an agronomist before treatment.",
    )
  );
}
export async function forecast(lat: number, lon: number) {
  // Open-Meteo supports CORS. A browser request also avoids a shared data-centre quota.
  const target =
    "https://api.open-meteo.com/v1/forecast?latitude=" +
    lat +
    "&longitude=" +
    lon +
    "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,precipitation_sum,wind_speed_10m_max,uv_index_max,sunrise,sunset,et0_fao_evapotranspiration&hourly=temperature_2m,precipitation_probability,weather_code&timezone=auto";
  try {
    const r = await fetch(target, {
      signal: AbortSignal.timeout(9500),
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    if (!r.ok) throw Error("Forecast unavailable.");
    const w: any = await r.json();
    if (!w?.daily?.time?.length || !w?.current || !w?.hourly?.time?.length)
      throw Error("Incomplete forecast.");
    return w;
  } catch {
    return api("weather?lat=" + lat + "&lon=" + lon);
  }
}
