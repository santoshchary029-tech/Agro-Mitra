"use client";
import Market from "./Market";
import Hands from "./Hands";
import { Planner, Family, Finance } from "./More";
import {
  Store,
  AudioLines,
  CalendarRange,
  ArrowUpRight,
  ShoppingBasket,
} from "lucide-react";
import {
  Clock,
  LanguagePicker,
  LanguageButton,
  Preferences,
  defaults,
  greetingFor,
  localParts,
  greeting,
  noVoice,
} from "./preferences";
import Microphone from "./Microphone";
import { say, unlockAudio } from "./voice";
import { coordinates, nearest, numericPlace } from "./places";
import calendar from "./calendar.json";
import React, { useEffect, useState, useRef } from "react";
import {
  LayoutDashboard,
  ScanLine,
  MessagesSquare,
  CloudSun,
  FlaskConical,
  Sprout,
  Landmark,
  Tractor,
  History,
  Settings,
  ChevronDown,
  ChevronRight,
  MapPin,
  Globe2,
  Bell,
  Menu,
  X,
  CalendarDays,
  CloudRain,
  Wind,
  Droplets,
  Sun,
  Cloud,
  CloudLightning,
  CloudFog,
  CloudSnow,
  Moon,
  Plus,
  Mic,
  Send,
  Paperclip,
  Sparkles,
  Camera,
  ImagePlus,
  Volume2,
  Printer,
  Languages,
  Trash2,
  Check,
  Navigation,
  RefreshCw,
  Bookmark,
  Search,
  BookOpen,
  Leaf,
  LoaderCircle,
  Pencil,
  CalendarCheck2,
  Download,
  WifiOff,
  Square,
  CloudDrizzle,
  PanelLeft,
  ShieldCheck,
  MessageCircle,
  NotebookPen,
  Sunrise,
  Sunset,
  ClipboardList,
  MicOff,
  LogOut,
} from "lucide-react";
import {
  initial,
  api,
  uid,
  store,
  get,
  advisory,
  forecast,
  condition,
  readFile,
  rank,
  match,
  schemes,
  languages,
  classify,
  model,
  bounds,
  type Entry,
  type Farm,
  type Book,
} from "./farm";

const pages = [
  "Dashboard",
  "Crop Doctor",
  "Ask Mitra",
  "Weather",
  "Soil analysis",
  "Crop planner",
  "Govt. schemes",
  "My farm",
  "History",
  "Settings",
  "Market",
  "Farm calendar",
];
const icons = [
  LayoutDashboard,
  ScanLine,
  MessagesSquare,
  CloudSun,
  FlaskConical,
  Sprout,
  Landmark,
  Tractor,
  History,
  Settings,
  Store,
  CalendarRange,
];
const sample = [
  "How much should I irrigate?",
  "Why are my leaves yellow?",
  "What should I plant?",
];
const fields = ["Soil pH", "Nitrogen", "Phosphorus", "Potassium"];
const keys = ["ph", "n", "p", "k"];
const dayString = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
const byDate = (a: Entry, b: Entry) => a.date.localeCompare(b.date);
const blank = {
  id: "",
  kind: "Task",
  date: "",
  title: "",
  detail: "",
} as Entry;
function Sky({
  code,
  night = false,
  size = 30,
}: {
  code: number;
  night?: boolean;
  size?: number;
}) {
  const Icon =
    code === 0
      ? night
        ? Moon
        : Sun
      : code < 3
        ? CloudSun
        : code === 3
          ? Cloud
          : code < 50
            ? CloudFog
            : code < 60
              ? CloudDrizzle
              : code < 70
                ? CloudRain
                : code < 80
                  ? CloudSnow
                  : code < 85
                    ? CloudRain
                    : code < 90
                      ? CloudSnow
                      : CloudLightning;
  return (
    <Icon
      size={size}
      strokeWidth={1.9}
      color={code <= 2 && !night ? "#ed9415" : "#5487a8"}
      fill={code === 0 ? "#ffc442" : "#faffff"}
    />
  );
}
function formatErr(e: any) {
  return e?.message || "Please try again.";
}
function paragraphs(s: string) {
  return s.split(/\*\*/).map((v, i) => (i % 2 ? <b key={i}>{v}</b> : v));
}
export default function App() {
  const [hands, HandsOpen] = useState(false),
    [marketStart, MarketStart] = useState(0),
    [seed, Seed] = useState(""),
    [marketKey, MarketKey] = useState(0);
  const notebook =
    "ag-guest-book" +
    (typeof window === "undefined" ? "" : get("ag-person") || "");
  const [picker, pick] = useState<"first" | "change" | "">(""),
    [prefs, Prefs] = useState(defaults);
  const cancelAudio = useRef<(() => void) | undefined>(undefined);
  const [page, setPage] = useState(0),
    [modal, setModal] = useState(""),
    [menu, setMenu] = useState(false),
    [collapsed, collapse] = useState(false);
  const [lang, L] = useState("English"),
    [dark, D] = useState(false),
    [now, N] = useState<Date>(),
    [online, O] = useState(true);
  const [book, B] = useState<Book>(initial),
    [sync, S] = useState(""),
    [tick, K] = useState(0);
  const ref = useRef(initial),
    version = useRef(0),
    sending = useRef(false),
    ready = useRef(false),
    dirty = useRef(false);
  const f = book.farms.find((x) => x.id === book.active) || book.farms[0],
    items = f.items;
  const [w, W] = useState<any>(),
    [werr, E] = useState(false),
    [reload, R] = useState(0);
  const [place, P] = useState(""),
    [results, U] = useState<any[]>([]),
    [searched, H] = useState(false);
  const [status, T] = useState(""),
    [busy, Q] = useState(""),
    [entry, A] = useState<Entry>(blank),
    [profile, F] = useState(f),
    [name, J] = useState("");
  const [input, I] = useState(""),
    [thread, C] = useState(""),
    [history, G] = useState("All"),
    [report, V] = useState<Entry>(),
    [image, M] = useState(""),
    [thumb, Y] = useState(""),
    [symptoms, Z] = useState("");
  const [voice, Listening] = useState(false),
    [reading, Speaking] = useState(""),
    [preparing, Preparing] = useState(false),
    [dictated, Dictated] = useState(false),
    [customName, NamePlace] = useState(""),
    [locating, Locating] = useState(false),
    [lookup, Lookup] = useState(""),
    pendingGPS = useRef(0),
    bottom = useRef<HTMLDivElement>(null);
  const [soil, Soil] = useState<Record<string, string>>({}),
    [season, Season] = useState("Kharif"),
    [water, Water] = useState("2"),
    [ph, Ph] = useState(""),
    [matches, Matches] = useState<ReturnType<typeof match>>();
  const [search, SearchText] = useState(""),
    [stars, Stars] = useState(false),
    [mode, Mode] = useState(false);
  const [translated, Translated] = useState(""),
    [context, Context] = useState("");
  const [, code, dict] = languages[lang],
    t = (k: string) => dict[k] || k;
  const zone =
    w?.timezone ||
    (f.place === "Pune, Maharashtra"
      ? "Asia/Kolkata"
      : Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata");
  const { day, hour } = now ? localParts(now, zone) : { day: "", hour: 9 };
  const [greet, GreetingIcon] = greetingFor(hour);
  const time = (iso: string) =>
    new Date("2000-01-01T" + iso.slice(-5) + ":00Z").toLocaleTimeString(code, {
      timeZone: "UTC",
      hourCycle: prefs.h24 ? "h23" : "h12",
      hour: "2-digit",
      minute: "2-digit",
    });
  const farmName = (farm: Farm) =>
    farm.id === "1" && farm.name === "My farm" ? t("My farm") : farm.name;
  const town = (farm: Farm) =>
    numericPlace(farm.place)
      ? t("Farm location")
      : farm.place === "Pune, Maharashtra"
        ? t(farm.place)
        : farm.place;
  const coords = coordinates(f.lat, f.lon);
  useEffect(() => {
    if (!numericPlace(f.place)) return;
    let live = true;
    Lookup("Looking up your location…");
    nearest(f.lat, f.lon).then((name) => {
      if (!live) return;
      const current = ref.current.farms.find((a) => a.id === f.id);
      if (
        !current ||
        !numericPlace(current.place) ||
        current.lat !== f.lat ||
        current.lon !== f.lon
      )
        return;
      if (name) patch({ place: name }, f.id);
      Lookup(name ? "" : "No place found. Please enter a name.");
    });
    return () => {
      live = false;
    };
  }, [f.id, f.place, f.lat, f.lon, online, reload]);
  useEffect(() => {
    if (modal !== "location") {
      pendingGPS.current++;
      Locating(false);
    }
  }, [modal]);
  function useGPS() {
    if (!navigator.geolocation) return T("Location unavailable");
    const id = ++pendingGPS.current;
    Locating(true);
    T("");
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const { latitude: lat, longitude: lon } = p.coords;
        const name = await nearest(lat, lon);
        if (id !== pendingGPS.current) return;
        Locating(false);
        if (name) {
          selectPlace(lat, lon, name);
          return;
        }
        patch({ lat, lon, place: "" });
        NamePlace("");
        T("No place found. Please enter a name.");
      },
      () => {
        if (id === pendingGPS.current) {
          Locating(false);
          T("Location unavailable. Search by town.");
        }
      },
      { timeout: 12000, maximumAge: 60000 },
    );
  }
  const updatePrefs = (pref: typeof defaults) => {
    Prefs(pref);
    store("ag-preferences", pref);
  };
  const displayError = (s: string) =>
    Object.hasOwn(dict, s) ? t(s) : t("Please try again.");
  const date = (
    s: string,
    options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
  ) => {
    const stamp = new Date(s + "T12:00:00");
    const value = stamp.toLocaleDateString(code, options);
    // Small ICU builds can silently substitute English names or "M12".
    const tag = code.split("-")[0] as keyof typeof calendar;
    const names = calendar[tag];
    if (!names || !/[a-z]/i.test(value) || isNaN(stamp.getTime())) return value;
    const localNumber = (n: number) =>
      String(n).replace(/\d/g, (digit) =>
        ["as", "bn"].includes(tag)
          ? "০১২৩৪৫৬৭৮৯"[+digit]
          : tag === "mr"
            ? "०१२३४५६७८९"[+digit]
            : digit,
      );
    const weekday =
      options.weekday &&
      (options.weekday === "long" ? names.days : names.short)[stamp.getDay()];
    const fields = [
      options.day && localNumber(stamp.getDate()),
      options.month && names.months[stamp.getMonth()],
      options.year && localNumber(stamp.getFullYear()),
    ];
    return (weekday ? weekday + ", " : "") + fields.filter(Boolean).join(" ");
  };
  const c = w?.current,
    d = w?.daily;
  const tasks = items.filter((x) => x.kind === "Task").sort(byDate),
    pending = tasks.filter((x) => !x.done && x.date <= day);
  const reports = items.filter((x) =>
    ["Soil analysis", "Crop Doctor", "Crop planner"].includes(x.kind),
  );
  const chats = items.filter((x) => x.kind.startsWith("Chat:")),
    messages = chats.filter((x) => x.kind === "Chat:" + thread).reverse();
  const nav = (i: number) => {
    if (i !== 0 && i !== 2) Dictated(false);
    setPage(i);
    setModal("");
    setMenu(false);
    T("");
    M("");
    Y("");
    Z("");
    window.scrollTo(0, 0);
    stopAudio();
    Listening(false);
    if (i !== 2) Context("");
  };
  function go(i: number) {
    if (busy) return;
    window.location.hash = "p" + i;
    nav(i);
  }
  function modalOpen(s: string) {
    T("");
    setModal(s);
    setMenu(false);
    Translated("");
    if (s === "location") {
      NamePlace(numericPlace(f.place) ? "" : f.place);
      H(false);
      P("");
      U([]);
    }
  }
  function change(b: Book) {
    ref.current = b;
    B(b);
    dirty.current = true;
    saveCache();
    flush();
  }
  function saveCache() {
    if (
      !store(notebook, {
        book: ref.current,
        dirty: dirty.current,
        version: version.current,
      })
    )
      S("Device storage full. Export your records.");
  }
  async function flush() {
    if (sending.current || !ready.current || !dirty.current) return;
    if (!navigator.onLine) {
      S("Saved on this device. Waiting for connection.");
      return;
    }
    sending.current = true;
    S("Saving…");
    try {
      while (dirty.current) {
        const b = ref.current;
        const r = await api("book", { book: b, version: version.current });
        version.current = r.version;
        dirty.current = ref.current !== b;
        saveCache();
      }
      S("");
    } catch (e) {
      S(formatErr(e));
    } finally {
      sending.current = false;
    }
  }
  useEffect(() => {
    let done = false;
    async function init() {
      const cached = get(notebook);
      if (cached?.book && !ready.current) {
        ref.current = cached.book;
        B(cached.book);
        version.current = cached.version;
        dirty.current = cached.dirty;
      }
      try {
        const r = await api("book");
        if (done) return;

        if (!dirty.current) {
          ref.current = r.book || initial;
          B(ref.current);
          version.current = r.version;
          saveCache();
        }
        ready.current = true;
        S("");
        flush();
      } catch {
        if (!done) S("Offline copy");
      }
    }
    function route() {
      const n = Number(window.location.hash.slice(2));
      nav(Number.isInteger(n) && n >= 0 && n < pages.length ? n : 0);
    }
    function connection() {
      O(navigator.onLine);
      if (navigator.onLine) {
        if (!ready.current) init();
        else flush();
        R((x) => x + 1);
      }
    }
    N(new Date());
    Prefs({ ...defaults, ...get("ag-preferences") });
    route();
    const pref = get("ag-lang");
    if (Object.hasOwn(languages, pref)) L(pref);
    else pick("first");
    D(!!get("ag-dark"));
    O(navigator.onLine);
    init();
    function refreshNotebook(event: StorageEvent) {
      if (
        event.key !== notebook ||
        dirty.current ||
        sending.current ||
        !ready.current
      )
        return;
      const other = get(notebook);
      if (other?.book && !other.dirty && other.version > version.current) {
        version.current = other.version;
        ref.current = other.book;
        B(other.book);
      }
    }
    window.addEventListener("storage", refreshNotebook);
    window.addEventListener("hashchange", route);
    window.addEventListener("online", connection);
    window.addEventListener("offline", connection);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        setModal("");
        setMenu(false);
      }
    };
    window.addEventListener("keydown", esc);
    if (
      "serviceWorker" in navigator &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    )
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => {
      done = true;
      cancelAudio.current?.();
      window.removeEventListener("storage", refreshNotebook);
      window.removeEventListener("hashchange", route);
      window.removeEventListener("online", connection);
      window.removeEventListener("offline", connection);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = code;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.classList.toggle("contrast", prefs.contrast);
    document.documentElement.classList.toggle("simple", prefs.simple);
    document.documentElement.style.fontSize =
      Math.max(prefs.size, prefs.simple ? 112 : 100) + "%";
    document.title = "AgroMitra AI · " + t(pages[page]);
  }, [lang, dark, prefs, page]);
  useEffect(() => {
    function validate(e: Event) {
      const input = e.target as HTMLInputElement;
      if (!input?.setCustomValidity) return;
      input.setCustomValidity("");
      if (e.type === "invalid")
        input.setCustomValidity(
          t(
            input.validity.valueMissing
              ? "Please fill in this field."
              : input.validity.rangeOverflow || input.validity.rangeUnderflow
                ? "Enter a value in the allowed range."
                : "Check this value.",
          ),
        );
    }
    document.addEventListener("invalid", validate, true);
    document.addEventListener("input", validate, true);
    return () => {
      document.removeEventListener("invalid", validate, true);
      document.removeEventListener("input", validate, true);
    };
  }, [lang]);
  useEffect(() => {
    let done = false;
    const key = "weather" + f.lat + "," + f.lon;
    const old = get(key);
    W(old);
    E(!!old);
    function fetchW() {
      forecast(f.lat, f.lon)
        .then((r) => {
          if (!done && r.current) {
            W(r);
            E(false);
            store(key, r);
          }
        })
        .catch(() => {
          if (!done) E(true);
        });
    }
    fetchW();
    const timer = setInterval(fetchW, 1800000);
    return () => {
      done = true;
      clearInterval(timer);
    };
  }, [f.lat, f.lon, reload, online]);
  useEffect(() => {
    if (page === 2) bottom.current?.scrollIntoView({ block: "nearest" });
  }, [page, messages.length, busy]);
  function patch(fields: Partial<Farm>, id = f.id) {
    const b = ref.current;
    change({
      ...b,
      farms: b.farms.map((a) => (a.id === id ? { ...a, ...fields } : a)),
    });
  }
  function record(e: Entry, remove = false) {
    const list = ref.current.farms
      .find((x) => x.id === f.id)!
      .items.filter((x) => x.id !== e.id);
    patch({ items: remove ? list : [e, ...list] });
  }
  function toggle(e: Entry) {
    record({ ...e, done: !e.done });
  }
  function openReport(e: Entry) {
    V(e);
    modalOpen("report");
  }
  function add(kind: string, e?: Entry) {
    A(e || { ...blank, kind, date: day });
    modalOpen("task");
  }
  function editFarm(create = false) {
    J(book.name);
    F(
      create
        ? {
            ...initial.farms[0],
            id: uid(),
            name: "",
            place: f.place,
            lat: f.lat,
            lon: f.lon,
          }
        : f,
    );
    modalOpen("profile");
  }
  function switchTo(id: string) {
    change({ ...book, active: id });
    C("");
    I("");
    Soil({});
    Ph("");
    Matches(undefined);
    go(0);
  }
  function selectPlace(lat: number, lon: number, place: string) {
    pendingGPS.current++;
    T("");
    patch({ lat, lon, place });
    setModal("");
    if (f.lat !== lat || f.lon !== lon) W(undefined);
    else R((x) => x + 1);
  }
  async function run(kind: string, task: () => Promise<void>) {
    if (busy) return;
    Q(kind);
    T("");
    try {
      await task();
    } catch (e) {
      T(formatErr(e));
    } finally {
      Q("");
    }
  }
  function ai(task: string, question: string, img = "", extra = "") {
    const summary = {
      location: town(f),
      crops: f.crop,
      soil: f.soil,
      area: f.area,
      water: f.water,
      weather:
        c && !werr
          ? { now: c, rain: d.precipitation_probability_max[0] }
          : "Unavailable",
      recent: reports
        .slice(0, 2)
        .map((x) => x.date + " " + x.detail.slice(0, 520)),
      conversation: messages
        .slice(-3)
        .map((x) => [x.title, x.detail.slice(0, 600)]),
    };
    return api("ai", {
      task,
      lang,
      question,
      image: img || undefined,
      context:
        task === "chat" || task === "scan"
          ? (extra + "\n" + JSON.stringify(summary)).slice(0, 7900)
          : "",
    }).then((x) => x.answer as string);
  }
  function ask(text = input) {
    if (busy || (!text.trim() && !image)) return;
    const voiced = dictated && text === input;
    if (voiced) unlockAudio();
    stopAudio();
    const q = text.trim() || t("What can you see in this crop photo?"),
      id = thread || uid(),
      pic = image,
      small = thumb;
    if (page !== 2) {
      setPage(2);
      window.history.pushState(null, "", "#p2");
      window.scrollTo(0, 0);
    }
    C(id);
    I(q);
    run("chat", async () => {
      const answer = await ai("chat", q, pic, context);
      Dictated(false);
      if (
        voiced &&
        window.location.hash === "#p2" &&
        document.documentElement.lang === code
      )
        speak(answer, false, true);
      record({
        id: uid(),
        kind: "Chat:" + id,
        title: q.slice(0, 1000),
        detail: answer,
        date: day,
        thumb: small,
      });
      I("");
      M("");
      Y("");
      Context("");
    });
  }
  function stopAudio() {
    cancelAudio.current?.();
    cancelAudio.current = undefined;
    Speaking("");
    Preparing(false);
  }
  function speak(s: string, intro = false, force = false) {
    stopAudio();
    T("");
    if (!force && reading === s) return;
    Speaking(s);
    Preparing(true);
    cancelAudio.current = say(
      s,
      code,
      prefs.rate,
      () => {
        Speaking("");
        Preparing(false);
      },
      () => {
        Speaking("");
        Preparing(false);
        T(noVoice);
      },
      intro,
      () => Preparing(false),
    );
  }
  function listen() {
    if (busy) return;
    stopAudio();
    T("");
    Listening(true);
  }
  function upload(file?: File) {
    if (file)
      run("upload", async () => {
        const pic = await readFile(file);
        if (!pic.startsWith("data:image")) throw Error("Choose an image.");
        M(pic);
        Y(await readFile(file, 134));
      });
  }
  function makeReport(kind: string, title: string, detail: string, thumb = "") {
    const e = { id: uid(), kind, title, detail, date: day, thumb };
    record(e);
    openReport(e);
  }
  function analyze() {
    run("scan", async () => {
      const s = mode
        ? await classify(image, t)
        : await ai("scan", symptoms, image);
      makeReport(
        "Crop Doctor",
        (mode ? s.split("\n")[2] : s.split("\n")[0])
          .replaceAll("*", "")
          .slice(0, 90) || "Crop check",
        s,
        thumb,
      );
    });
  }
  function extract(file?: File) {
    if (file)
      run("extract", async () => {
        const values = JSON.parse(
          await ai("extract", "Read my soil test", await readFile(file)),
        );
        Soil(
          Object.fromEntries(
            keys.map((k) => [
              k,
              typeof values[k] === "number" ? String(values[k]) : "",
            ]),
          ),
        );
        T("Review extracted values before saving.");
      });
  }
  function soilReport() {
    const v = Number(soil.ph);
    Ph(soil.ph);
    const levels = keys.slice(1).map((k, i) => rank(Number(soil[k]), i));
    const nutrients = levels.map(
      (level, i) =>
        t(fields[i + 1]) +
        "  ·  " +
        soil[keys[i + 1]] +
        " kg/ha  ·  " +
        t(level),
    );
    const low = levels.flatMap((l, i) =>
      l === "Low" ? [t(fields[i + 1])] : [],
    );
    const s = [
      t("Soil pH") +
        "  " +
        v +
        "  ·  " +
        (v < 6
          ? t("Acidic")
          : v > 8.5
            ? t("High pH")
            : t("Check crop-specific range")),
      ...nutrients,
      "",
      f.crop || t("Field plan"),
      low.length
        ? t("Ask the soil lab for a crop-specific plan prioritising") +
          " " +
          low.join(", ") +
          "."
        : t(
            "No low NPK reading in the selected reference. Check crop demand before adding fertilizer.",
          ),
      levels.includes("High")
        ? t(
            "Review high readings with your lab before adding more of those nutrients.",
          )
        : t("Account for nutrients from compost and previous crops."),
      v < 6 || v > 8.5
        ? t("Ask for an amendment test before changing pH.")
        : t(
            "Use mature compost where suitable. Keep a record of applications.",
          ),
      "",
      t(
        "TNAU general rating chart • kg/ha. Local lab interpretation takes priority.",
      ),
    ];
    makeReport(
      "Soil analysis",
      "pH " + v + " · N " + soil.n + " / P " + soil.p + " / K " + soil.k,
      s.join("\n"),
    );
  }

  const btn = (label: string, Icon: any, click: () => void, cls = "ghost") => (
    <button
      type="button"
      className={cls}
      onClick={click}
      title={t(label)}
      aria-label={t(label)}
    >
      <Icon size={18} />
      {!cls.includes("icon") && t(label)}
    </button>
  );
  const fileInput = (label: string, Icon: any, camera = false, doc = false) => (
    <label
      className={label ? "btn light" : "attach"}
      title={label ? t(label) : t("Attach photo")}
    >
      <Icon size={20} />
      {t(label)}
      <input
        className="hiddenFile"
        type="file"
        aria-label={t(label || "Attach photo")}
        accept={doc ? "image/*,application/pdf" : "image/*"}
        capture={camera ? "environment" : undefined}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (doc) extract(file);
          else upload(file);
          e.target.value = "";
        }}
      />
    </label>
  );
  const working = busy && (
    <span className="working">
      <LoaderCircle className="spin" size={20} />
      {t(busy === "scan" ? "Examining photo…" : "Working…")}
    </span>
  );
  const language = (
    <LanguageButton
      lang={lang}
      open={() => {
        stopAudio();
        Listening(false);
        pick("change");
      }}
    />
  );
  const compose = (
    <>
      {dictated && !busy && (
        <small className="voiceHint" role="status">
          {t("Review your question, then tap Send.")}
        </small>
      )}
      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
      >
        {image && (
          <button
            type="button"
            onClick={() => {
              M("");
              Y("");
            }}
          >
            <img src={thumb} width="40" alt={t("Attachment")} />
            <X size={15} />
          </button>
        )}
        {fileInput("", Paperclip)}
        <input
          value={input}
          maxLength={1000}
          disabled={!!busy}
          placeholder={t("Ask anything about farming…")}
          aria-label={t("Ask a question")}
          onChange={(e) => {
            I(e.target.value);
            if (!e.target.value) Dictated(false);
          }}
        />
        {btn(
          voice ? "Stop" : "Voice input",
          voice ? MicOff : Mic,
          listen,
          "icon" + (voice ? " active" : ""),
        )}
        <button
          aria-label={t("Send")}
          disabled={!!busy}
          className="primary icon"
        >
          <Send size={18} />
        </button>
      </form>
    </>
  );
  const prompts = (
    <div className="pills">
      {sample.map((x) => (
        <button key={x} disabled={!!busy} onClick={() => ask(t(x))}>
          {t(x)}
        </button>
      ))}
    </div>
  );
  const askBox = (
    <div className="panel mitra">
      <div className="row">
        <span className="spark">
          <Sparkles size={22} />
        </span>
        <h2>{t("Ask Mitra")}</h2>
        <span className="ai">AI</span>
      </div>
      <p>{t("How can I help your farm today?")}</p>
      {compose}
      {prompts}
    </div>
  );
  const weather = (
    <div className="banner">
      {c && d ? (
        <>
          <div className="row headline">
            <Sky code={c.weather_code} night={!c.is_day} size={53} />
            <strong>{Math.round(c.temperature_2m)}°C</strong>
            <div>
              <b>{t(condition(c.weather_code))}</b>
              <div className="range">
                {t("Maximum")} {Math.round(d.temperature_2m_max[0])}° &nbsp;{" "}
                {t("Minimum")} {Math.round(d.temperature_2m_min[0])}°
              </div>
            </div>
          </div>
          <div className="metrics">
            {[
              [
                CloudRain,
                "Rain",
                d.precipitation_probability_max[0] === null
                  ? "–"
                  : d.precipitation_probability_max[0] + "%",
              ],
              [Droplets, "Humidity", c.relative_humidity_2m + "%"],
              [Wind, "Wind", Math.round(c.wind_speed_10m) + " km/h"],
            ].map(([Icon, k, v]: any) => (
              <div key={k}>
                <Icon size={18} />
                {t(k)} <b>{v}</b>
              </div>
            ))}
          </div>
          <div className="row wrap">
            {page === 0 ? (
              <button className="forecast" onClick={() => go(3)}>
                {t("View forecast")}
                <CalendarDays size={16} />
              </button>
            ) : (
              btn("Refresh", RefreshCw, () => R((x) => x + 1), "forecast")
            )}
            <span className="stamp">
              {werr
                ? t("Saved forecast") +
                  " · " +
                  date(c.time.slice(0, 10)) +
                  " " +
                  time(c.time)
                : "Open-Meteo · " + time(c.time)}
            </span>
          </div>
        </>
      ) : (
        <div>
          <h2>{t(werr ? "Weather unavailable" : "Loading forecast…")}</h2>
          {werr ? (
            btn(
              "Try again",
              RefreshCw,
              () => {
                R((x) => x + 1);
                E(false);
              },
              "forecast",
            )
          ) : (
            <LoaderCircle className="spin" />
          )}
        </div>
      )}
    </div>
  );
  const listTask = (e: Entry) => (
    <div className={"task" + (e.done ? " complete" : "")} key={e.id}>
      <button
        aria-label={t("Done") + " " + e.title}
        className="check"
        onClick={() => toggle(e)}
      >
        {e.done && <Check size={15} />}
      </button>
      <button className="fill text" onClick={() => add(e.kind, e)}>
        {e.title}
        {e.detail && <small>{e.detail.slice(0, 60)}</small>}
      </button>
      <small>{e.date === day ? t("Today") : date(e.date)}</small>
    </div>
  );
  const suggest = () => {
    const label = t("Check root-zone moisture");
    return (
      <div className="row suggested">
        <Droplets size={22} />
        <div className="fill">
          <b>{label}</b>
          <small>{t("Suggested")}</small>
        </div>
        {btn(
          "Add task",
          Plus,
          () => add("Task", { ...blank, date: day, title: label }),
          "icon light",
        )}
      </div>
    );
  };
  const taskBox = (
    <div className="panel">
      <div className="between">
        <h2 className="row">
          <CalendarCheck2 size={22} />
          {t("Today’s tasks")}
        </h2>
        {btn("Add task", Plus, () => add("Task"))}
      </div>
      {tasks.filter((x) => x.date === day || (!x.done && x.date < day))
        .length ? (
        tasks
          .filter((x) => x.date === day || (!x.done && x.date < day))
          .slice(0, 3)
          .map(listTask)
      ) : (
        <>
          {suggest()}
          <small>{t("No tasks due today")}</small>
        </>
      )}
      <button className="link" onClick={() => go(7)}>
        {t("View tasks")}
        <ChevronRight size={15} />
      </button>
    </div>
  );
  const rowReport = (e: Entry) => (
    <div className="task" key={e.id}>
      {e.thumb ? (
        <img src={e.thumb} alt="" width="45" />
      ) : (
        <BookOpen size={20} />
      )}
      <button className="text fill" onClick={() => openReport(e)}>
        {e.title}
        <small>
          {t(e.kind)} · {date(e.date)}
        </small>
      </button>
      {btn(
        "Delete",
        Trash2,
        () => {
          A(e);
          modalOpen("remove");
        },
        "icon",
      )}
    </div>
  );
  const quick = [1, 4, 5, 6].map((i, j) => (
    <button key={i} className={"action a" + j} onClick={() => go(i)}>
      <div className="copy">
        <b>{t(pages[i])}</b>
        <small>
          {t(
            ["Scan a leaf", "Check nutrients", "Plan crops", "Find support"][j],
          )}
        </small>
      </div>
      <span className={"art pos" + j} />
    </button>
  ));
  const location = (
    <button
      className="location"
      onClick={() => modalOpen("location")}
      aria-label={t("Change location") + " · " + town(f)}
    >
      <MapPin size={19} />
      <span className="geoText" title={town(f) + " · " + coords}>
        <b>{town(f)}</b>
        <small>{coords}</small>
      </span>
      <ChevronDown size={15} />
    </button>
  );
  const amount = (kind: string) =>
    items
      .filter((x) => x.kind === kind)
      .reduce((a, x) => a + (x.amount || 0), 0);
  const totals = [
    amount("Income"),
    amount("Expenses"),
    amount("Income") - amount("Expenses"),
  ];
  const alert = status && (
    <div role="status" className="notice">
      {displayError(status)}
      {btn("Close", X, () => T(""), "icon")}
    </div>
  );
  const title = (text: string) => <h2>{t(text)}</h2>;
  const readingBtn = (text: string, intro = false) =>
    btn(
      reading === text && text
        ? "Stop"
        : intro
          ? "Play introduction"
          : "Listen",
      reading === text ? (preparing ? LoaderCircle : Square) : Volume2,
      () => speak(text, intro),
      "light",
    );
  const active = "active";
  const farmSwitch = (
    <button className="farmSwitch" onClick={() => modalOpen("farms")}>
      <span className="square">
        <Tractor size={21} />
      </span>
      <span className="fill text">
        {farmName(f)}
        <small>{f.area || t("Switch farm")}</small>
      </span>
      <ChevronDown size={16} />
    </button>
  );
  const actions = (
    <div className="row wrap">
      {btn("Add task", Plus, () => add("Task"), "primary")}
      {btn("Add entry", NotebookPen, () => add("Expenses"), "light")}
    </div>
  );
  const brief = [
    t(greet) + " " + (book.name || t("Farmer")),
    town(f),
    c && !werr
      ? t(condition(c.weather_code)) +
        " " +
        Math.round(c.temperature_2m) +
        "°C. " +
        (d ? advisory(d).map(t).join(". ") : "")
      : t("Weather unavailable"),
    pending.length
      ? pending.map((e) => e.title).join(". ")
      : t("No tasks due today"),
  ].join(". ");
  useEffect(() => {
    if (
      !now ||
      !c ||
      werr ||
      page !== 0 ||
      picker ||
      hands ||
      voice ||
      reading ||
      document.hidden
    )
      return;
    const p = get("ag-notify");
    if (!p?.on) return;
    const stamp = now.toLocaleTimeString("en-GB", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    if (
      p.from > p.to
        ? stamp >= p.from || stamp < p.to
        : stamp >= p.from && stamp < p.to
    )
      return;
    const key = notebook + "brief" + f.id;
    if (get(key) === day) return;
    store(key, day);
    if ("Notification" in window && Notification.permission === "granted")
      try {
        new Notification("AgroMitra", { body: brief });
      } catch {}
    speak(brief);
  }, [now, page, c, werr]);
  function marketGo(i = 0, title = "") {
    Seed(title);
    MarketStart(i);
    MarketKey((k) => k + 1);
    go(10);
  }
  async function act(
    question: string,
    intent: string,
    language: string,
    history: string,
    signal: AbortSignal,
  ) {
    const tr = (s: string) => languages[language][2][s] || s;
    if (intent.startsWith("page")) {
      go(Number(intent.slice(4)));
      return "";
    }
    if (intent.startsWith("lang")) {
      const l = intent.slice(4);
      L(l);
      store("ag-lang", l);
      return "";
    }
    if (intent === "brief") return brief;
    if (intent === "report") return reports[0]?.detail || tr("No saved report");
    if (intent === "tasks")
      return pending.map((e) => e.title).join(". ") || tr("No tasks due today");
    if (intent === "expenses") {
      const period = /month/i.test(question) ? day.slice(0, 7) : day;
      return (
        tr("Expenses") +
        " ₹" +
        items
          .filter((e) => e.date.startsWith(period) && e.kind === "Expenses")
          .reduce((a, e) => a + (e.amount || 0), 0)
      );
    }
    if (["prices", "services", "sell"].includes(intent)) {
      marketGo(
        intent === "prices" ? 4 : intent === "services" ? 1 : 0,
        intent === "sell" ? question.slice(0, 85) : "",
      );
      return "";
    }
    if (intent === "camera") {
      go(1);
      setTimeout(
        () =>
          document.querySelector<HTMLInputElement>("input[capture]")?.click(),
        350,
      );
      return "";
    }
    if (intent === "expense" || intent === "task") {
      const n = Number(question.replace(/,/g, "").match(/\d+(?:\.\d+)?/)?.[0]);
      if (intent === "expense" && !n) {
        add("Expenses");
        return tr("Amount");
      }
      const tomorrow =
        /tomorrow/i.test(question) || question.includes(tr("Tomorrow"));
      const date = tomorrow
        ? new Date(Date.parse(day + "T00:00:00Z") + 86400000)
            .toISOString()
            .slice(0, 10)
        : day;
      record({
        ...blank,
        id: uid(),
        kind: intent === "expense" ? "Expenses" : "Task",
        title: question.slice(0, 220),
        date,
        amount: intent === "expense" ? n : undefined,
      });
      return tr("Done");
    }
    const context = JSON.stringify({
      name: book.name,
      location: town(f),
      crop: f.crop,
      water: f.water,
      soil: f.soil,
      area: f.area,
      day,
      weather: werr
        ? undefined
        : { now: c, rain: d?.precipitation_probability_max?.slice(0, 3) },
      tasks: pending.slice(0, 4).map((e) => e.title),
      reports: reports.slice(0, 2).map((e) => e.detail.slice(0, 350)),
      history,
    }).slice(0, 7900);
    return (
      await api(
        "ai",
        { task: "chat", question, context, lang: language },
        signal,
      )
    ).answer;
  }
  function launch() {
    stopAudio();
    Listening(false);
    HandsOpen(true);
  }
  if (!now)
    return (
      <div className="boot">
        <img src="/favicon.svg" width={54} alt="AgroMitra" />
      </div>
    );
  const pickerUI = picker ? (
    <LanguagePicker
      first={picker === "first"}
      lang={lang}
      rate={prefs.rate}
      close={() => pick("")}
      apply={(name) => {
        L(name);
        store("ag-lang", name);
        Translated("");
        pick("");
        T("");
      }}
    />
  ) : null;
  if (picker === "first") return <div className="boot">{pickerUI}</div>;
  return (
    <div
      className={
        "shell" + (menu ? " open" : "") + (collapsed ? " compact" : "")
      }
    >
      {pickerUI}
      {hands && (
        <Hands
          t={t}
          lang={lang}
          rate={prefs.rate}
          profile={notebook + f.id}
          perform={act}
          close={() => HandsOpen(false)}
        />
      )}
      {!hands && !picker && !modal && !voice && (
        <button className="mitraFab" onClick={launch} aria-label="Hey Mitra">
          <AudioLines />
          <span>Hey Mitra</span>
        </button>
      )}
      {voice && (
        <Microphone
          lang={lang}
          t={displayError}
          close={() => Listening(false)}
          submit={(answer) => {
            Listening(false);
            Dictated(true);
            I(answer);
            requestAnimationFrame(() =>
              document
                .querySelector<HTMLInputElement>(".composer input:not([type])")
                ?.focus(),
            );
          }}
        />
      )}
      {menu && <div className="shade" onClick={() => setMenu(false)} />}
      <aside>
        <button
          className="brand"
          aria-label="AgroMitra AI"
          onClick={() => go(0)}
        >
          <img width="39" src="/favicon.svg" alt="" />
          <span>AgroMitra</span>
          <em>AI</em>
        </button>
        <nav>
          {pages.map((p, i) => {
            const Icon = icons[i];
            return (
              <React.Fragment key={p}>
                {[0, 1, 7].includes(i) && (
                  <h4>
                    {t(
                      i === 0
                        ? "Overview"
                        : i === 1
                          ? "Farm tools"
                          : "Workspace",
                    )}
                  </h4>
                )}
                <button
                  title={t(p)}
                  className={(page === i ? active : "") + " n" + i}
                  onClick={() => go(i)}
                >
                  <Icon size={20} />
                  <span>{t(p)}</span>
                  {i === 2 && <Sparkles size={15} className="star" />}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
        {farmSwitch}
      </aside>
      <div className="body">
        <header>
          <button
            aria-label={t("Menu")}
            className="menu icon"
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>
          <button
            aria-label={t("Toggle sidebar")}
            className="collapse icon"
            onClick={() => collapse(!collapsed)}
          >
            <PanelLeft size={19} />
          </button>
          {location}
          <div className="fill" />
          <Clock lang={lang} zone={zone} h24={prefs.h24} onBoundary={N} />
          {language}
          <button
            className="bell icon"
            aria-label={t("Notifications")}
            onClick={() => modalOpen("notifications")}
          >
            <Bell size={21} />
            {pending.length > 0 && <i />}
          </button>
          <button
            className="avatar"
            title={t("Profile")}
            aria-label={t("Profile")}
            onClick={() => editFarm()}
          >
            {book.name ? (
              Array.from(book.name)[0].toUpperCase()
            ) : (
              <Leaf size={20} />
            )}
          </button>
        </header>
        <main>
          {!online && (
            <div className="row">
              <WifiOff size={18} />
              {t("Offline")}
            </div>
          )}
          {sync && sync !== "Saving…" && (
            <div className="notice">
              {displayError(sync)}
              {btn(
                "Try again",
                RefreshCw,
                () => (ready.current ? flush() : window.location.reload()),
                "icon",
              )}
            </div>
          )}
          <div className="between top">
            <h1>
              {page === 0 ? (
                <>
                  <GreetingIcon
                    aria-hidden="true"
                    size={29}
                    className="greetingIcon"
                  />
                  {t(greet)}, {book.name.split(" ")[0] || t("Farmer")}!
                </>
              ) : (
                t(pages[page])
              )}
            </h1>
            {page === 0 ? (
              <span className="row date">
                <CalendarDays size={18} />
                {now &&
                  date(day, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
              </span>
            ) : page === 2 ? (
              btn(
                "New chat",
                Plus,
                () => {
                  C("");
                  M("");
                  Context("");
                  I("");
                },
                "light",
              )
            ) : page === 7 ? (
              actions
            ) : page === 3 ? (
              location
            ) : null}
          </div>
          {!modal && alert}
          {page === 10 && (
            <Market
              key={marketKey}
              t={t}
              area={town(f)}
              lang={lang}
              start={marketStart}
              seed={seed}
            />
          )}
          {page === 11 && (
            <Planner
              t={t}
              items={items}
              day={day}
              code={code}
              add={(date, title) => add("Task", { ...blank, date, title })}
            />
          )}
          {page === 0 && (
            <>
              {prefs.simple && (
                <section className="easy">
                  {[1, 2, 3, 4, 6].map((i) => {
                    const Icon = icons[i];
                    return (
                      <button key={i} onClick={() => go(i)}>
                        <Icon size={36} />
                        {t(pages[i])}
                      </button>
                    );
                  })}
                </section>
              )}
              {weather}
              <div className="homeDeals">
                <button onClick={() => marketGo()}>
                  <span>
                    <ShoppingBasket />
                  </span>
                  <div>
                    <b>{t("Farm market")}</b>
                    <small>{t("Buy and sell")}</small>
                  </div>
                  <ArrowUpRight />
                </button>
                <button onClick={launch}>
                  <span>
                    <AudioLines />
                  </span>
                  <div>
                    <b>Hey Mitra</b>
                    <small>{t("Hands-free")}</small>
                  </div>
                  <ArrowUpRight />
                </button>
              </div>
              {!prefs.simple && (
                <>
                  <h2 className="sub">{t("Quick actions")}</h2>
                  <section className="actions">{quick}</section>
                </>
              )}
              <section className="split homeSplit">
                {askBox}
                {taskBox}
              </section>
              {reports.length > 0 && (
                <section className="panel">
                  <div className="between">
                    {title("Latest reports")}
                    <button onClick={() => go(8)}>{t("View all")}</button>
                  </div>
                  {reports.slice(0, 3).map(rowReport)}
                </section>
              )}
            </>
          )}
          {page === 1 && (
            <section className="split">
              <div className="panel">
                <h2>{t("Upload crop photo")}</h2>
                <p>
                  {t(
                    "Take a clear photo in daylight. Include the whole leaf and any damage.",
                  )}
                </p>
                <div
                  className="drop"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    upload(e.dataTransfer.files[0]);
                  }}
                >
                  {image ? (
                    <img src={image} alt={t("Crop preview")} />
                  ) : (
                    <span className="art pos0" />
                  )}
                  <div className="row wrap">
                    {fileInput(
                      image ? "Change photo" : "Choose image",
                      ImagePlus,
                    )}
                    {fileInput("Camera", Camera, true)}
                    {image &&
                      btn(
                        "Remove",
                        X,
                        () => {
                          M("");
                          Y("");
                        },
                        "icon",
                      )}
                  </div>
                </div>
                <label>
                  {t("Symptoms or crop name")}
                  <textarea
                    maxLength={1200}
                    rows={2}
                    value={symptoms}
                    placeholder={t("Optional")}
                    onChange={(e) => Z(e.target.value)}
                  />
                </label>
                <label className="row">
                  <input
                    type="checkbox"
                    checked={mode}
                    onChange={(e) => Mode(e.target.checked)}
                  />
                  {t("Local analysis")} · MobileNetV2
                </label>
                <p>
                  {mode
                    ? t(
                        "Use a single supported leaf. First use downloads the model and runtime. The photo stays on your device until the thumbnail syncs.",
                      )
                    : t(
                        "Gemini receives the compressed photo and your notes. Keep people and personal information out of the frame.",
                      )}
                </p>
                <button
                  disabled={!image || !!busy}
                  className="primary"
                  onClick={analyze}
                >
                  <ScanLine size={19} />
                  {t("Analyze photo")}
                </button>
                {working}
              </div>
              <div className="stack">
                <div className="panel">
                  <h2 className="row">
                    <ShieldCheck />
                    {t("Crop check")}
                  </h2>
                  <p>
                    {t(
                      "Preliminary screening only. Confirm with a local agronomist.",
                    )}
                  </p>
                  <details>
                    <summary>MobileNetV2 · {t("38 classes")}</summary>
                    <p>
                      {t(
                        "Apple, blueberry, cherry, maize, grape, orange, peach, bell pepper, potato, raspberry, soybean, squash, strawberry and tomato. Only selected conditions per plant. Other subjects can be misclassified.",
                      )}
                    </p>
                    <a href={model} target="_blank" rel="noreferrer">
                      {t("Model card and terms")}
                    </a>
                  </details>
                </div>
                <div className="panel">
                  {title("History")}
                  {reports
                    .filter((x) => x.kind === "Crop Doctor")
                    .slice(0, 5)
                    .map(rowReport)}
                  {!reports.some((x) => x.kind === "Crop Doctor") && (
                    <p>{t("No reports yet")}</p>
                  )}
                </div>
              </div>
            </section>
          )}
          {page === 2 && (
            <section className="chatlayout">
              <div className="panel chat">
                <div className="scroll">
                  {!messages.length && !busy && (
                    <div className="welcome">
                      <span className="spark">
                        <Sparkles />
                      </span>
                      {title(greeting)}
                      <p>{t("Start typing or use the microphone.")}</p>
                      {readingBtn(t("Meet Mitra"), true)}
                      {prompts}
                    </div>
                  )}
                  {messages.map((e) => (
                    <React.Fragment key={e.id}>
                      <div className="bubble me">
                        {e.thumb && <img width={75} src={e.thumb} alt="" />}
                        {e.title}
                      </div>
                      <div className="bubble">
                        <b className="row">
                          <Sparkles size={17} />
                          Mitra
                        </b>
                        {paragraphs(e.detail)}
                        <div>{readingBtn(e.detail)}</div>
                      </div>
                    </React.Fragment>
                  ))}
                  {busy === "chat" && <div className="bubble me">{input}</div>}
                  {working}
                  <div ref={bottom} />
                </div>
                {context && (
                  <small>
                    {t("Ask a follow-up")} · {context.slice(0, 70)}
                  </small>
                )}
                {compose}
                <small>
                  {t(
                    "Gemini · Uses farm details, recent reports and forecast when available. Verify important advice locally.",
                  )}
                </small>
              </div>
              <div className="panel threads">
                {title("Chat history")}
                {!chats.length && <p>{t("No conversations yet")}</p>}
                {chats
                  .filter(
                    (e, i) => chats.findIndex((a) => a.kind === e.kind) === i,
                  )
                  .map((e) => (
                    <div key={e.id} className="task">
                      <button
                        className="fill text"
                        onClick={() => {
                          C(e.kind.slice(5));
                          Context("");
                        }}
                      >
                        {e.title.slice(0, 45)}
                        <small>{date(e.date)}</small>
                      </button>
                      {btn(
                        "Clear chat",
                        Trash2,
                        () => {
                          A(e);
                          modalOpen("remove");
                        },
                        "icon",
                      )}
                    </div>
                  ))}
                <details>
                  <summary>{t("Offline field guide")}</summary>
                  <p>
                    {t(
                      "For yellow leaves, note which leaves changed first. Check root moisture and drainage, photograph both sides and compare nearby plants before assuming a nutrient shortage.",
                    )}
                  </p>
                  <p>
                    {t(
                      "For irrigation, check the root zone and your crop’s growth stage. Avoid working saturated ground.",
                    )}
                  </p>
                </details>
              </div>
            </section>
          )}
          {page === 3 && (
            <>
              {weather}
              {d && (
                <>
                  <div className="panel">
                    <div className="between">
                      {title("Farming outlook")}
                      {!werr && readingBtn(advisory(d).map(t).join(" "))}
                    </div>
                    <p>
                      {werr
                        ? t("Saved forecast")
                        : advisory(d).map((x, i) => (
                            <span className="tip" key={i}>
                              {t(x)}
                            </span>
                          ))}
                    </p>
                    <small>
                      Open-Meteo ·{" "}
                      {date(c.time.slice(0, 10)) + " " + time(c.time)} ·{" "}
                      {w.timezone} ·{t("Field planning estimates")}
                    </small>
                  </div>
                  <div className="panel">
                    {title("7-day forecast")}
                    <section className="days">
                      {d.time.map((s: string, i: number) => (
                        <div key={s}>
                          <b>
                            {i
                              ? date(s, { weekday: "short", day: "numeric" })
                              : t("Today")}
                          </b>
                          <Sky code={d.weather_code[i]} size={35} />
                          <strong>
                            {Math.round(d.temperature_2m_max[i])}° /{" "}
                            {Math.round(d.temperature_2m_min[i])}°
                          </strong>
                          <small>{d.precipitation_sum[i]} mm</small>
                          <div className="row">
                            <Droplets size={14} />
                            {d.precipitation_probability_max[i] ?? "–"}%
                          </div>
                        </div>
                      ))}
                    </section>
                    <div className="row wrap">
                      <Sunrise />
                      {time(d.sunrise[0])} <Sunset />
                      {time(d.sunset[0])} · UV {d.uv_index_max[0]} · ET₀{" "}
                      {d.et0_fao_evapotranspiration[0]} mm
                    </div>
                  </div>
                  <div className="panel">
                    {title("Hourly forecast")}
                    <section className="days hours">
                      {w.hourly.time.map((s: string, i: number) =>
                        s >= c.time.slice(0, 13) + ":00" &&
                        i < Number(c.time.slice(11, 13)) + 24 ? (
                          <div key={s}>
                            {time(s)}
                            <Sky code={w.hourly.weather_code[i]} />
                            <b>{Math.round(w.hourly.temperature_2m[i])}°</b>
                            <small>
                              {w.hourly.precipitation_probability[i]}%
                            </small>
                          </div>
                        ) : null,
                      )}
                    </section>
                    <a
                      href="https://open-meteo.com/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t("Weather data by Open-Meteo")}
                    </a>
                  </div>
                </>
              )}
            </>
          )}

          {page === 4 && (
            <section className="split">
              <form
                className="panel"
                onSubmit={(e) => {
                  e.preventDefault();
                  soilReport();
                }}
              >
                {title("Soil test")}
                <p>
                  {t("Enter the readings from your soil test.")}{" "}
                  {t(
                    "Use available elemental N, P and K in kg/ha. Do not enter ppm, P₂O₅ or K₂O.",
                  )}
                </p>
                {fileInput("Upload soil report", ImagePlus, false, true)}
                {working}
                <small>
                  {t(
                    "Gemini · JPG, PNG or PDF. Hide name, address and IDs before uploading.",
                  )}
                </small>
                <div className="grid">
                  {keys.map((k, i) => (
                    <label key={k}>
                      {t(fields[i])}
                      {i ? " (kg/ha)" : ""}
                      <input
                        type="number"
                        step="any"
                        min={i ? 0 : 1}
                        max={i ? 4000 : 14}
                        required
                        value={soil[k] || ""}
                        onChange={(e) => Soil({ ...soil, [k]: e.target.value })}
                      />
                    </label>
                  ))}
                </div>
                <button className="primary" disabled={!!busy}>
                  <FlaskConical size={18} />
                  {t("Analyze soil")}
                </button>
              </form>
              <div className="stack">
                <div className="panel">
                  {title("Nutrient report")}
                  {["n", "p", "k"].map((k, i) => (
                    <div className="nutrient" key={k}>
                      <div className="between">
                        <b>{t(fields[i + 1])}</b>
                        {soil[k] ? t(rank(+soil[k], i)) : "–"}
                      </div>
                      <div className="track">
                        <div
                          style={{
                            width:
                              Math.min(
                                100,
                                (+soil[k] / bounds[i][1]) * 80 || 0,
                              ) + "%",
                          }}
                        />
                      </div>
                      <small>
                        {t("Medium")} · {bounds[i].join(" – ")} kg/ha
                      </small>
                    </div>
                  ))}
                  <a
                    href="https://agritech.tnau.ac.in/agriculture/agri_soil_rating.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t("TNAU soil rating chart")}
                  </a>
                  <p>
                    {t(
                      "General reference for Tamil Nadu. Use local laboratory recommendations for rates and timing.",
                    )}
                  </p>
                </div>
                <div className="panel">
                  {title("History")}
                  {reports
                    .filter((x) => x.kind === "Soil analysis")
                    .slice(0, 4)
                    .map(rowReport)}
                </div>
              </div>
            </section>
          )}
          {page === 5 && (
            <section className="split">
              <form
                className="panel"
                onSubmit={(e) => {
                  e.preventDefault();
                  Matches(match(season, +water, +ph));
                }}
              >
                {title("Crop selection")}
                <p>
                  {t(
                    "Compare eight crops using broad Indian season, water and pH guidelines. This rule-based shortlist needs a local variety and climate check.",
                  )}
                </p>
                <label>
                  {t("Season")}
                  <select
                    value={season}
                    onChange={(e) => {
                      Season(e.target.value);
                      Matches(undefined);
                    }}
                  >
                    {["Kharif", "Rabi", "Summer"].map((x) => (
                      <option key={x} value={x}>
                        {t(x)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Water supply")}
                  <select
                    value={water}
                    onChange={(e) => {
                      Water(e.target.value);
                      Matches(undefined);
                    }}
                  >
                    {["Limited", "Moderate", "Abundant"].map((x, i) => (
                      <option key={x} value={i + 1}>
                        {t(x)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Soil pH")}
                  <input
                    step="any"
                    type="number"
                    required
                    min={1}
                    max={14}
                    value={ph}
                    onChange={(e) => {
                      Ph(e.target.value);
                      Matches(undefined);
                    }}
                  />
                </label>
                <button className="primary">
                  <Sprout size={18} />
                  {t("Find crops")}
                </button>
              </form>
              <div className="panel">
                {title("Crop recommendations")}
                {matches ? (
                  matches.length ? (
                    <>
                      {matches.map((x) => (
                        <div className="rec" key={x[0]}>
                          <b>{t(x[0])}</b>
                          <small>
                            {x[1].split(" / ").map(t).join(" / ")} · pH {x[3]}–
                            {x[4]} ·{" "}
                            {t(["", "Limited", "Moderate", "Abundant"][x[2]])}
                          </small>
                          <p>{t(x[5])}</p>
                        </div>
                      ))}
                      {btn(
                        "Save report",
                        Bookmark,
                        () =>
                          makeReport(
                            "Crop planner",
                            matches.map((x) => t(x[0])).join(", "),
                            t(season) +
                              " · pH " +
                              ph +
                              " · " +
                              t(
                                ["", "Limited", "Moderate", "Abundant"][+water],
                              ) +
                              "\n\n" +
                              matches
                                .map((x) => t(x[0]) + " · " + t(x[5]))
                                .join("\n\n"),
                          ),
                        "light",
                      )}
                    </>
                  ) : (
                    <p>
                      {t("No results")} ·{" "}
                      {t("No listed crop meets all three conditions.")}
                    </p>
                  )
                ) : (
                  <div className="welcome">
                    <span className="art pos2" />
                    <p>{t("Find suitable crops")}</p>
                  </div>
                )}
              </div>
            </section>
          )}
          {page === 6 && (
            <>
              <div className="row wrap">
                <input
                  className="fill"
                  type="search"
                  value={search}
                  onChange={(e) => SearchText(e.target.value)}
                  placeholder={t("Find a scheme")}
                />
                {btn(
                  "Bookmarked",
                  Bookmark,
                  () => Stars(!stars),
                  stars ? "primary" : "light",
                )}
              </div>
              <p>
                {t(
                  "India · Check current eligibility, documents and application dates with the official agency before applying.",
                )}
              </p>
              <Finance t={t} ask={ask} />
              <section className="schemeGrid">
                {schemes
                  .filter(
                    (x) =>
                      [...x, t(x[1]), t(x[2])]
                        .join(" ")
                        .toLowerCase()
                        .includes(search.toLowerCase()) &&
                      (!stars || book.stars.includes(x[0])),
                  )
                  .map(([title, type, info, url]) => (
                    <div key={title} className="panel">
                      <div className="between">
                        <Landmark />
                        {btn(
                          t("Bookmark") + " " + title,
                          Bookmark,
                          () =>
                            change({
                              ...book,
                              stars: book.stars.includes(title)
                                ? book.stars.filter((a) => a !== title)
                                : [...book.stars, title],
                            }),
                          book.stars.includes(title)
                            ? "icon primary"
                            : "icon light",
                        )}
                      </div>
                      <h2>{title}</h2>
                      <small>{t(type)}</small>
                      <p>{t(info)}</p>
                      <a href={url} target="_blank" rel="noreferrer">
                        {t("Visit official site")}
                      </a>
                    </div>
                  ))}
                {!schemes.some(
                  (x) =>
                    [...x, t(x[1]), t(x[2])]
                      .join(" ")
                      .toLowerCase()
                      .includes(search.toLowerCase()) &&
                    (!stars || book.stars.includes(x[0])),
                ) && t("No results")}
              </section>
            </>
          )}
          {page === 7 && (
            <>
              <section className="split">
                <div className="panel">
                  <div className="between">
                    <h2>{farmName(f)}</h2>
                    {btn("Edit", Pencil, () => editFarm())}
                  </div>
                  <p>
                    {[town(f), f.area, f.crop, f.soil, f.water]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <div className="row wrap">
                    {btn(
                      "Switch farm",
                      Tractor,
                      () => modalOpen("farms"),
                      "light",
                    )}
                    {btn("Add farm", Plus, () => editFarm(true), "light")}
                  </div>
                </div>
                <div className="panel">
                  {title("Farm records")}
                  <div className="totals">
                    {totals.map((n, i) => (
                      <div key={i}>
                        <small>{t(["Income", "Expenses", "Balance"][i])}</small>
                        <h2>
                          ₹
                          {n.toLocaleString(code, { maximumFractionDigits: 2 })}
                        </h2>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
              <section className="split">
                <div className="panel">
                  {title("All tasks")}
                  {!tasks.length && suggest()}
                  {tasks.filter((x) => !x.done).map(listTask)}
                  {tasks.some((x) => x.done) && (
                    <>
                      <p>{t("Completed")}</p>
                      {tasks.filter((x) => x.done).map(listTask)}
                    </>
                  )}
                </div>
                <div className="panel">
                  {title("Farm activities")}
                  {!items.some((x) =>
                    ["Income", "Expenses", "Field notes", "Crop"].includes(
                      x.kind,
                    ),
                  ) && <p>{t("Add entry")}</p>}
                  {items
                    .filter((x) =>
                      ["Income", "Expenses", "Field notes", "Crop"].includes(
                        x.kind,
                      ),
                    )
                    .sort(byDate)
                    .reverse()
                    .map((e) => (
                      <div className="task" key={e.id}>
                        <div className="fill">
                          {e.title}
                          <small>
                            {date(e.date)} · {t(e.kind)}
                          </small>
                        </div>
                        {e.amount ? "₹" + e.amount : ""}
                        {btn("Edit", Pencil, () => add(e.kind, e), "icon")}
                      </div>
                    ))}
                </div>
              </section>
            </>
          )}
          {page === 8 && (
            <div className="panel">
              <div className="pills">
                {["All", "Crop Doctor", "Soil analysis", "Crop planner"].map(
                  (x) => (
                    <button
                      key={x}
                      className={history === x ? "sel" : ""}
                      onClick={() => G(x)}
                    >
                      {t(x)}
                    </button>
                  ),
                )}
              </div>
              {reports
                .filter((e) => history === "All" || history === e.kind)
                .map(rowReport)}
              {!reports.some(
                (e) => history === "All" || history === e.kind,
              ) && <p>{t("No reports yet")}</p>}
            </div>
          )}
          {page === 9 && (
            <section className="split">
              <div className="panel">
                {title("Profile")}
                <div className="task">
                  <span className="fill">{book.name || t("Farmer")}</span>
                  {btn("Edit", Pencil, () => editFarm())}
                </div>
                <div className="task">
                  {t("Language")}
                  <div className="fill" />
                  {language}
                </div>
                <div className="task introHelp">
                  {readingBtn(t("Meet Mitra"), true)}
                  <small>
                    {t(
                      "Voice recordings are sent to Gemini for transcription. Audio is not stored in your farm notebook.",
                    )}
                  </small>
                </div>
                <label className="task">
                  {t("Dark mode")}
                  <input
                    type="checkbox"
                    checked={dark}
                    onChange={() => {
                      store("ag-dark", !dark);
                      D(!dark);
                    }}
                  />
                </label>
                {farmSwitch}
                <Family
                  t={t}
                  brief={brief}
                  code={code}
                  day={day}
                  rate={prefs.rate}
                />
                <Preferences pref={prefs} update={updatePrefs} t={t} />
              </div>
              <div className="panel">
                {title("Farm records")}
                <p>
                  {t(
                    "No sign-in required. This browser holds the access key to your saved notebook. Anyone using this browser profile can read it. Export before clearing browser data. AI requests send selected images, messages and relevant farm context to Gemini. Location searches and farm coordinates use Open-Meteo.",
                  )}
                </p>
                <div className="row wrap">
                  {btn(
                    "Export data",
                    Download,
                    () => {
                      const a = document.createElement("a");
                      a.href = URL.createObjectURL(
                        new Blob([JSON.stringify(book, null, 2)], {
                          type: "application/json",
                        }),
                      );
                      a.download = "AgroMitra-" + day + ".json";
                      a.click();
                      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
                    },
                    "light",
                  )}
                </div>
              </div>
            </section>
          )}
        </main>
        <footer>
          {t("AgroMitra assistant")} ·{" "}
          {t("Preliminary screening only. Confirm with a local agronomist.")}
        </footer>
      </div>
      <div className="mobileNav">
        {[0, 1, 2, 10, 7].map((i, j) => {
          const Icon = icons[i];
          return (
            <button
              key={i}
              onClick={() => go(i)}
              className={i === page ? "sel" : ""}
            >
              <Icon size={21} />
              {lang === "Malayalam"
                ? ["വീട്", "സ്കാൻ", "മിത്ര", "വിപണി", "കൃഷി"][j]
                : t(["Home", "Crop scan", "Ask Mitra", "Market", "Farm"][j])}
            </button>
          );
        })}
      </div>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busy) setModal("");
          }}
        >
          <div className="dialog panel" role="dialog" aria-modal="true">
            <div className="between">
              <h2>
                {t(
                  (
                    {
                      profile: "Farm profile",
                      task: entry.id
                        ? "Edit"
                        : entry.kind === "Task"
                          ? "Add task"
                          : "Add entry",
                      location: "Farm location",
                      farms: "Your farms",
                      notifications: "Notifications",
                      remove: "Delete",
                      report: report?.kind || "Report",
                    } as Record<string, string>
                  )[modal],
                )}
              </h2>
              {btn(
                "Close",
                X,
                () => {
                  setModal("");
                  stopAudio();
                },
                "icon",
              )}
            </div>
            {alert}
            {working}
            {modal === "profile" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  change({
                    ...book,
                    name: name.trim(),
                    active: profile.id,
                    farms: book.farms.some((a) => a.id === profile.id)
                      ? book.farms.map((a) =>
                          a.id === profile.id
                            ? { ...profile, items: a.items }
                            : a,
                        )
                      : [...book.farms, profile],
                  });
                  setModal("");
                  if (f.id !== profile.id) {
                    C("");
                    go(7);
                  }
                }}
              >
                <label>
                  {t("Your name")}
                  <input
                    maxLength={40}
                    value={name}
                    onChange={(e) => J(e.target.value)}
                  />
                </label>
                <div className="grid">
                  {(["name", "area", "crop", "soil", "water"] as const).map(
                    (k, i) => (
                      <label key={k}>
                        {t(
                          [
                            "Farm name",
                            "Farm area",
                            "Current crops",
                            "Soil type",
                            "Irrigation",
                          ][i],
                        )}
                        <input
                          maxLength={80}
                          required={!i}
                          value={profile[k]}
                          placeholder={i === 1 ? t("2 acres") : ""}
                          onChange={(e) =>
                            F({ ...profile, [k]: e.target.value })
                          }
                        />
                      </label>
                    ),
                  )}
                </div>
                <small>
                  {town(profile)} ·{" "}
                  {t("Change location from the top bar after saving.")}
                </small>
                <button className="primary">{t("Save changes")}</button>
              </form>
            )}
            {modal === "farms" && (
              <>
                {book.farms.map((a) => (
                  <button
                    key={a.id}
                    className="task full"
                    onClick={() => switchTo(a.id)}
                  >
                    <Tractor size={20} />
                    <span className="fill text">
                      {farmName(a)}
                      <small>{town(a)}</small>
                    </span>
                    {a.id === f.id && <Check size={20} />}
                  </button>
                ))}
                {btn("Add farm", Plus, () => editFarm(true), "primary")}
              </>
            )}
            {modal === "notifications" && (
              <>
                {pending.length ? (
                  pending.map(listTask)
                ) : (
                  <p>{t("No pending tasks")}</p>
                )}
                {d && !werr && advisory(d).map((x) => <p key={x}>{t(x)}</p>)}
                {btn("Add task", Plus, () => add("Task"), "primary")}
              </>
            )}
            {modal === "location" && (
              <>
                <div className="locationCard">
                  <MapPin size={22} />
                  <div>
                    <strong>{town(f)}</strong>
                    <small>{coords}</small>
                  </div>
                </div>
                {numericPlace(f.place) && lookup && <p>{t(lookup)}</p>}
                <button
                  className="light locateMe"
                  type="button"
                  onClick={useGPS}
                  disabled={locating}
                >
                  {locating ? (
                    <LoaderCircle className="spin" size={18} />
                  ) : (
                    <Navigation size={18} />
                  )}
                  {t(
                    locating ? "Looking up your location…" : "Use my location",
                  )}
                </button>
                <form
                  className="row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    run("places", async () => {
                      H(false);
                      U([]);
                      const r = await api(
                        "places?q=" + encodeURIComponent(place),
                      );
                      H(true);
                      U(r.results || []);
                    });
                  }}
                >
                  <input
                    autoFocus
                    required
                    minLength={2}
                    value={place}
                    placeholder={t("Search city or village")}
                    onChange={(e) => P(e.target.value)}
                  />
                  <button className="primary icon" aria-label={t("Search")}>
                    <Search size={20} />
                  </button>
                </form>
                {results.map((a) => (
                  <button
                    className="task full text"
                    key={a.id}
                    onClick={() =>
                      selectPlace(
                        a.latitude,
                        a.longitude,
                        [a.name, a.admin1].filter(Boolean).join(", "),
                      )
                    }
                  >
                    {[a.name, a.admin1, a.country].filter(Boolean).join(", ")}
                  </button>
                ))}
                {searched && !results.length && <p>{t("No results")}</p>}
                <details
                  className="rename"
                  open={numericPlace(f.place) || undefined}
                >
                  <summary>{t("Name this location")}</summary>
                  <form
                    className="row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!numericPlace(customName))
                        selectPlace(f.lat, f.lon, customName.trim());
                    }}
                  >
                    <input
                      maxLength={105}
                      value={customName}
                      aria-label={t("Place name")}
                      placeholder={t("Place name")}
                      onChange={(e) => NamePlace(e.target.value)}
                    />
                    <button
                      className="primary"
                      disabled={numericPlace(customName)}
                    >
                      {t("Save")}
                    </button>
                  </form>
                </details>
                <small className="geoSource">
                  {t("Location names are approximate.")} ·{" "}
                  <a
                    href="https://www.geonames.org/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    GeoNames
                  </a>{" "}
                  ·{" "}
                  <a
                    href="https://creativecommons.org/licenses/by/4.0/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    CC BY 4.0
                  </a>
                </small>
              </>
            )}
            {modal === "task" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!entry.title.trim()) return;
                  record({
                    ...entry,
                    id: entry.id || uid(),
                    amount: ["Income", "Expenses"].includes(entry.kind)
                      ? entry.amount
                      : undefined,
                  });
                  setModal("");
                }}
              >
                <label>
                  {t("Record type")}
                  <select
                    value={entry.kind}
                    onChange={(e) => A({ ...entry, kind: e.target.value })}
                  >
                    {["Task", "Income", "Expenses", "Field notes", "Crop"].map(
                      (x) => (
                        <option value={x} key={x}>
                          {t(x)}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <label>
                  {t(entry.kind === "Task" ? "Task name" : "Description")}
                  <input
                    autoFocus
                    maxLength={140}
                    required
                    value={entry.title}
                    onChange={(e) => A({ ...entry, title: e.target.value })}
                  />
                </label>
                <label>
                  {t(entry.kind === "Crop" ? "Planting date" : "Date")}
                  <input
                    type="date"
                    min="1990-01-01"
                    max="2100-12-31"
                    required
                    value={entry.date}
                    onChange={(e) => A({ ...entry, date: e.target.value })}
                  />
                </label>
                {["Income", "Expenses"].includes(entry.kind) && (
                  <label>
                    {t("Amount (₹)")}
                    <input
                      type="number"
                      min=".01"
                      step=".01"
                      required
                      value={entry.amount || ""}
                      onChange={(e) => A({ ...entry, amount: +e.target.value })}
                    />
                  </label>
                )}
                <label>
                  {t("Field notes")}
                  <textarea
                    maxLength={1500}
                    value={entry.detail}
                    onChange={(e) => A({ ...entry, detail: e.target.value })}
                  />
                </label>
                <div className="row">
                  <button className="primary">{t("Save")}</button>
                  {entry.id && btn("Delete", Trash2, () => modalOpen("remove"))}
                </div>
              </form>
            )}
            {modal === "remove" && (
              <>
                <p>
                  {t("Delete")} · {entry.title}?
                </p>
                <div className="row">
                  {btn(
                    "Delete",
                    Trash2,
                    () => {
                      if (entry.kind.startsWith("Chat:")) {
                        patch({
                          items: items.filter((x) => x.kind !== entry.kind),
                        });
                        C("");
                      } else record(entry, true);
                      setModal("");
                    },
                    "primary",
                  )}
                  {btn("Cancel", X, () => setModal(""))}
                </div>
              </>
            )}
            {modal === "report" && report && (
              <>
                <p>
                  {farmName(f)} ·{" "}
                  {date(report.date, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}{" "}
                  · {translated ? t("Report") : report.title}
                </p>
                {report.thumb && (
                  <img width="130" src={report.thumb} alt={t("Crop")} />
                )}
                <div className="answer">
                  {paragraphs(translated || report.detail)}
                </div>
                <small>
                  {t(
                    "Preliminary screening only. Confirm with a local agronomist.",
                  )}
                </small>
                <div className="row wrap">
                  {readingBtn(translated || report.detail)}
                  {btn(
                    translated ? "Original" : "Translate",
                    Languages,
                    () =>
                      run("translate", async () =>
                        Translated(
                          translated
                            ? ""
                            : await ai("translate", report.detail),
                        ),
                      ),
                    "light",
                  )}
                  {language}
                  {btn(
                    "Print / Save PDF",
                    Printer,
                    () => window.print(),
                    "light",
                  )}
                  {btn(
                    "Ask a follow-up",
                    MessagesSquare,
                    () => {
                      C("");
                      I("");
                      Context(report.detail);
                      go(2);
                    },
                    "primary",
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
