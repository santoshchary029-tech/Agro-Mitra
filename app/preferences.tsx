"use client";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Clock3,
  Volume2,
  Globe2,
  ChevronDown,
  X,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Square,
} from "lucide-react";
import { languages } from "./farm";

export const defaults = {
  simple: false,
  contrast: false,
  size: 100,
  rate: 1,
  h24: false,
};
type Pref = typeof defaults;
type Trans = (s: string) => string;
export const greeting =
  "Hello, farmer! How can I help you with your crops today?";
export const noVoice =
  "No voice is available for this language on this device. You can still read the text.";
export function say(
  text: string,
  code: string,
  rate: number,
  stop: () => void,
  fail: () => void,
) {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) {
    fail();
    return;
  }
  synth.cancel();
  let cancelled = false;
  function start() {
    if (cancelled) return;
    const voices = synth.getVoices();
    const match = (v: SpeechSynthesisVoice) =>
      v.lang.toLowerCase().replace("_", "-");
    const voice =
      voices.find((v) => match(v) === code.toLowerCase()) ||
      voices.find((v) => match(v).split("-")[0] === code.split("-")[0]);
    if (!voice) {
      fail();
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = code;
    u.rate = rate;
    u.onend = () => {
      if (!cancelled) stop();
    };
    u.onerror = () => {
      if (!cancelled) fail();
    };
    try {
      synth.speak(u);
    } catch {
      fail();
    }
  }
  const timer = window.setTimeout(start, synth.getVoices().length ? 0 : 400);
  return () => {
    cancelled = true;
    window.clearTimeout(timer);
    synth.cancel();
  };
}
export function LanguagePicker({
  first,
  lang,
  apply,
  close,
  rate,
}: {
  first: boolean;
  lang: string;
  apply: (name: string) => void;
  close: () => void;
  rate: number;
}) {
  const [selected, select] = useState(lang),
    [playing, play] = useState(""),
    [warning, warn] = useState("");
  const dialog = useRef<HTMLDialogElement>(null),
    cancel = useRef<(() => void) | undefined>(undefined);
  const [native, code, dict] = languages[selected];
  const t = (s: string) => dict[s] || s;
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    d
      .querySelector<HTMLElement>("#language-heading")
      ?.focus({ preventScroll: true });
    d.scrollTop = 0;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancel.current?.();
      d.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  const stop = () => {
    cancel.current?.();
    play("");
    warn("");
  };
  const speak = (key: string, isGreeting = false) => {
    stop();
    const token = isGreeting ? "greeting" : key;
    if (playing === token) return;
    const [label, tag, table] = languages[key];
    play(token);
    cancel.current = say(
      isGreeting ? table[greeting] : label,
      tag,
      rate,
      () => play(""),
      () => {
        play("");
        warn(table[noVoice]);
      },
    );
  };
  const title = "Choose your language";
  return (
    <dialog
      className={"picker " + (first ? "first" : "")}
      lang={code}
      ref={dialog}
      aria-labelledby="language-heading"
      onCancel={(e) => {
        e.preventDefault();
        if (!first) close();
      }}
      onClick={(e) => {
        if (!first && e.target === dialog.current) close();
      }}
    >
      <div className="pickerInner">
        <div className="intro">
          <div className="wordmark">
            <img src="/favicon.svg" width={36} height={36} alt="" /> AgroMitra{" "}
            <em>AI</em>
          </div>
          <h1 id="language-heading" tabIndex={-1}>
            {t(title)}
          </h1>
          <div className="multititle">
            {["Telugu", "Hindi", "Tamil", "English"]
              .filter((x) => x !== selected)
              .slice(0, 3)
              .map((x) => (
                <span key={x} lang={languages[x][1]}>
                  {languages[x][2][title]}
                </span>
              ))}
          </div>
          {!first && (
            <button
              type="button"
              className="dismiss icon"
              aria-label={t("Close")}
              onClick={close}
            >
              <X />
            </button>
          )}
        </div>
        <div className="choices">
          {Object.entries(languages).map(([key, [label, tag, table]]) => (
            <div
              className={"choice" + (selected === key ? " chosen" : "")}
              key={key}
              lang={tag}
            >
              <button
                type="button"
                className="selectLanguage"
                data-language={key}
                aria-pressed={selected === key}
                onClick={() => {
                  stop();
                  select(key);
                  if (!first) apply(key);
                }}
              >
                <span className="ring">
                  {selected === key && <Check size={15} />}
                </span>
                <span>
                  <b>{label}</b>
                  <small lang="en">{key}</small>
                </span>
              </button>
              <button
                type="button"
                className="talk"
                aria-label={table["Preview language"] + " · " + label}
                aria-pressed={playing === key}
                onClick={() => speak(key)}
              >
                {playing === key ? <Square size={17} /> : <Volume2 size={19} />}
              </button>
            </div>
          ))}
        </div>
        <div className="pickerEnd">
          {warning && (
            <div role="status" className="speechNote">
              {warning}
            </div>
          )}
          {first ? (
            <>
              <button
                className="greet"
                type="button"
                onClick={() => speak(selected, true)}
              >
                {playing === "greeting" ? (
                  <Square size={17} />
                ) : (
                  <Volume2 size={20} />
                )}
                {t(playing === "greeting" ? "Stop" : "Play greeting")}
              </button>
              <button
                className="proceed primary"
                type="button"
                onClick={() => apply(selected)}
              >
                {t("Continue")}
                <Check size={19} />
              </button>
            </>
          ) : (
            <small>{t("Tap the speaker to hear a language.")}</small>
          )}
        </div>
      </div>
    </dialog>
  );
}
export function LanguageButton({
  lang,
  open,
}: {
  lang: string;
  open: () => void;
}) {
  return (
    <button
      className="lang switchLang"
      aria-label={languages[lang][2]["Change language"]}
      type="button"
      onClick={open}
    >
      <Globe2 size={19} />
      <span>{languages[lang][0]}</span>
      <ChevronDown size={15} />
    </button>
  );
}
export function localParts(d: Date, zone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const values = Object.fromEntries(parts.map((v) => [v.type, v.value]));
  return {
    day: [values.year, values.month, values.day].join("-"),
    hour: Number(values.hour),
  };
}
export function greetingFor(hour: number) {
  if (hour < 5 || hour >= 21) return ["Good night", Moon] as const;
  if (hour < 12) return ["Good morning", Sunrise] as const;
  if (hour < 17) return ["Good afternoon", Sun] as const;
  return ["Good evening", Sunset] as const;
}
export const Clock = memo(function Clock({
  lang,
  zone,
  h24,
  onBoundary,
}: {
  lang: string;
  zone: string;
  h24: boolean;
  onBoundary: (date: Date) => void;
}) {
  const [instant, set] = useState(() => new Date());
  const [, , dict] = languages[lang];
  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat(languages[lang][1], {
        timeZone: zone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: h24 ? "h23" : "h12",
      }),
    [lang, zone, h24],
  );
  useEffect(() => {
    let timer = 0,
      last = -1;
    const tick = () => {
      clearTimeout(timer);
      const current = new Date();
      set(current);
      const min = Math.floor(current.getTime() / 60000);
      if (last !== min) {
        last = min;
        onBoundary(current);
      }
      timer = window.setTimeout(tick, 1005 - current.getMilliseconds());
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    window.addEventListener("focus", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
      window.removeEventListener("focus", tick);
    };
  }, [zone, onBoundary]);
  const label =
    zone === "Asia/Calcutta" || zone === "Asia/Kolkata"
      ? "IST"
      : zone.replaceAll("_", " ");
  return (
    <span className="liveClock" title={zone}>
      <Clock3 size={17} />
      <time aria-label={dict["Local time"]} dateTime={instant.toISOString()}>
        {formatter.format(instant)}
      </time>
      <small>{label}</small>
    </span>
  );
});
export function Preferences({
  t,
  pref,
  update,
}: {
  t: Trans;
  pref: Pref;
  update: (p: Pref) => void;
}) {
  return (
    <section className="prefs">
      <h2>{t("Accessibility")}</h2>
      {(["simple", "contrast"] as const).map((k, i) => (
        <label className="task" key={k}>
          <span>
            {t(i ? "High contrast" : "Simple mode")}
            {!i && (
              <small>
                {t("Use larger buttons and see the main farm tools first.")}
              </small>
            )}
          </span>
          <input
            name={k}
            type="checkbox"
            checked={pref[k]}
            onChange={(e) => update({ ...pref, [k]: e.target.checked })}
          />
        </label>
      ))}
      <label>
        {t("Text size")}
        <select
          name="size"
          value={pref.size}
          onChange={(e) => update({ ...pref, size: +e.target.value })}
        >
          {[100, 112, 125].map((n, i) => (
            <option key={n} value={n}>
              {t(["Standard", "Large", "Extra large"][i])}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("Speech speed")}
        <select
          name="rate"
          value={pref.rate}
          onChange={(e) => update({ ...pref, rate: +e.target.value })}
        >
          {[0.75, 1, 1.25].map((n, i) => (
            <option key={n} value={n}>
              {t(["Slow", "Normal", "Fast"][i])}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("Time format")}
        <select
          name="clock"
          value={pref.h24 ? "24" : "12"}
          onChange={(e) => update({ ...pref, h24: e.target.value === "24" })}
        >
          <option value="12">{t("12-hour clock")}</option>
          <option value="24">{t("24-hour clock")}</option>
        </select>
      </label>
    </section>
  );
}
