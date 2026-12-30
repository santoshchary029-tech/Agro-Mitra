"use client";
import React, { useRef, useState, useEffect } from "react";
import {
  Mic,
  MicOff,
  X,
  Volume2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  AudioLines,
  Check,
  LoaderCircle,
} from "lucide-react";
import { api, languages, store, get } from "./farm";
import { recording } from "./Microphone";
import { say, silence, pauseVoice, unlockAudio } from "./voice";

const wake =
  /^(?:(?:hey|hi|hello|hai|हेलो|हाय|हे|ఓ|హే|హాయ్|ஹே|ஹாய்|ಹೇ|ಹಾಯ್|ഹേ|হে|হাই|હે|હાય|ਹੇ|ਹੈ|ହେ|ହାଏ)\s*[,!.]?\s*)?(?:agro\s*)?(?:mith?ra+h?|meeth?ra|మిత్రా?|मित्रा?|मितरा|மித்ரா|மித்ர|ಮಿತ್ರಾ?|മിത്രാ?|মিত্ৰ|মিত্র|મિત્ર|ਮਿੱਤਰਾ?|ମିତ୍ର)[\s,!.।?]*/iu;
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\d]+/gu, " ")
    .trim();
export function detect(s: string, fallback: string) {
  const scripts: Record<string, string> = {
    Telugu: "Telugu",
    Tamil: "Tamil",
    Kannada: "Kannada",
    Malayalam: "Malayalam",
    Gujarati: "Gujarati",
    Punjabi: "Gurmukhi",
    Odia: "Oriya",
  };
  for (const k in scripts)
    if (new RegExp("\\p{Script=" + scripts[k] + "}", "u").test(s)) return k;
  if (/[ঀ-৿]/.test(s))
    return /[ৰৱ]/.test(s) || fallback === "Assamese" ? "Assamese" : "Bengali";
  if (/[ऀ-ॿ]/.test(s))
    return /आहे|मला|माझ|किती|शेत|पाणी|माझ्या|काय/.test(s) ||
      (fallback === "Marathi" && !/है|मेरी|कितना/.test(s))
      ? "Marathi"
      : "Hindi";
  return /[a-z]{3}/i.test(s) ? "English" : fallback;
}
const navKeys = [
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
export function command(text: string, lang: string) {
  const q = normalize(text);
  const has = (key: string) =>
    [key, languages[lang][2][key]]
      .filter(Boolean)
      .some((s) => q.includes(normalize(s)));
  const dest = navKeys.findIndex(
    (k, i) =>
      has(k) &&
      (q === normalize(k) ||
        q === normalize(languages[lang][2][k] || k) ||
        /open|show|go to|खोल|చూప|திற|ತೆರೆ|খুল|खुल|ਜਾਓ|ଖୋଲ/.test(q) ||
        (q.length < 32 && i !== 3)),
  );
  if (has("Go home") || q === "home") return "page0";
  if (has("Open camera") || q === "camera") return "camera";
  if (
    has("Sell my crop") ||
    has("Sell produce") ||
    /sell my|list my|sell \d/.test(q)
  )
    return "sell";
  if (has("Read my last report") || /last report/.test(q)) return "report";
  if (has("Today’s expenses") || /how much.*spen/.test(q)) return "expenses";
  if (has("Add expense") || /spent|खर्च|ఖర్చు/.test(q)) return "expense";
  if (
    has("Add reminder") ||
    has("Add task") ||
    /remind me|याद दिला|గుర్తు/.test(q)
  )
    return "task";
  if (
    has("Give me my briefing") ||
    has("Morning briefing") ||
    has("What should I do today?")
  )
    return "brief";

  if (has("Replay") || has("Repeat answer")) return "replay";
  if (has("Stop speaking") || has("End session")) return "end";
  if (has("Today’s tasks")) return "tasks";
  if (has("Mandi prices") || has("Compare prices")) return "prices";
  if (has("Farm services")) return "services";
  for (const [k, [label]] of Object.entries(languages))
    if (
      (q === normalize(label) ||
        q === k.toLowerCase() ||
        /language|भाषा|భాష|மொழி|ಭಾಷೆ|भाषेत|ভাষা|ભાષા|ഭാഷ|ਭਾਸ਼ਾ|ଭାଷା/.test(q)) &&
      (q.includes(k.toLowerCase()) || q.includes(normalize(label)))
    )
      return "lang" + k;
  return dest >= 0 ? "page" + dest : "ask";
}
// Match the user's own wake sample using the sequence of normalized spectral bands.
function distance(a: number[][], b: number[][]) {
  if (
    !a.length ||
    !b.length ||
    Math.max(a.length, b.length) > 2.1 * Math.min(a.length, b.length)
  )
    return 1;
  let row = new Float32Array(b.length + 1).fill(Infinity);
  row[0] = 0;
  for (const frame of a) {
    const next = new Float32Array(row.length).fill(Infinity);
    b.forEach((v, i) => {
      let d = 1;
      for (let j = 0; j < v.length; j++) d -= v[j] * frame[j];
      next[i + 1] = Math.min(next[i], row[i], row[i + 1]) + Math.max(0, d);
    });
    row = next;
  }
  return row[b.length] / Math.max(a.length, b.length);
}
export default function Hands({
  lang,
  rate,
  t,
  close,
  perform,
  profile,
}: {
  lang: string;
  rate: number;
  t: (s: string) => string;
  close: () => void;
  perform: (
    q: string,
    intent: string,
    language: string,
    history: string,
    signal: AbortSignal,
  ) => Promise<string>;
  profile: string;
}) {
  const [mode, Mode] = useState("ready"),
    [q, Q] = useState(""),
    [answer, A] = useState(""),
    [error, E] = useState(""),
    [level, Meter] = useState(0),
    [prefs, Set] = useState(() => ({
      auto: true,
      short: true,
      memory: false,
      ...get("ag-talk"),
    })),
    [paused, PauseAudio] = useState(false),
    [settings, Settings] = useState(false);
  const [draft, D] = useState(""),
    [confirm, Confirm] = useState(false);
  const current = useRef({ lang, rate, t, perform, prefs });
  current.current = { lang, rate, t, perform, prefs };
  const state = useRef("ready"),
    stop = useRef<() => void>(() => {}),
    pending = useRef<any>(null),
    last = useRef(""),
    req = useRef<AbortController | null>(null),
    session = useRef(0),
    until = useRef(0),
    speaker = useRef<(() => void) | undefined>(undefined),
    history = useRef<string[]>(
      prefs.memory ? get("ag-talk-log-" + profile) || [] : [],
    ),
    dialog = useRef<HTMLDialogElement>(null),
    active = useRef(false),
    wakePrint = useRef<number[][]>([]),
    pausedRef = useRef(false);
  const setMode = (s: string) => {
    state.current = s;
    Mode(s);
  };
  function update(k: string, value: boolean) {
    const p = { ...prefs, [k]: value };
    Set(p);
    store("ag-talk", p);
  }
  function reset() {
    session.current++;
    req.current?.abort();
    speaker.current?.();
    speaker.current = undefined;
    pausedRef.current = false;
    PauseAudio(false);
    pauseVoice(false);
    pending.current = null;
    Confirm(false);
    active.current = false;
    stop.current();
    Meter(0);
    setMode("ready");
  }
  function end() {
    reset();
    close();
  }
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    const hide = () => {
      if (document.hidden) reset();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", reset);
    return () => {
      reset();
      d.close();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", reset);
    };
  }, []);
  function resume() {
    until.current = Date.now() + 480;
    setMode(active.current ? "listening" : "ready");
  }
  function interrupt() {
    speaker.current?.();
    speaker.current = undefined;
    pauseVoice(false);
    PauseAudio(false);
    pausedRef.current = false;
    resume();
  }
  function speak(text: string, language = lang) {
    speaker.current?.();
    last.current = text;
    A(text);
    setMode("speaking");
    until.current = Date.now() + 650;
    pausedRef.current = false;
    PauseAudio(false);
    speaker.current = say(
      text,
      languages[language][1],
      current.current.rate,
      resume,
      () => {
        E("Audio unavailable in this browser.");
        resume();
      },
    );
  }
  async function handle(input: string, detected?: string) {
    req.current?.abort();
    const control = new AbortController();
    req.current = control;
    const { lang, t, perform, prefs } = current.current;
    const clean = input.trim().replace(wake, "").trim();
    Q(input);
    E("");
    D("");
    const language = prefs.auto
      ? detected && languages[detected]
        ? detected
        : detect(clean, lang)
      : lang;
    const tr = (s: string) => languages[language][2][s] || s;
    if (!clean) return speak(tr("How can I help?"), language);
    let intent = command(clean, language),
      question = clean;
    if (intent === "end") {
      end();
      return;
    }
    if (intent === "replay") {
      speak(last.current || t("How can I help?"), language);
      return;
    }
    if (pending.current) {
      const x = pending.current;
      pending.current = null;
      Confirm(false);
      if (
        ![
          normalize(tr("Yes")),
          normalize(t("Yes")),
          "yes",
          "confirm",
          normalize(tr("Confirm")),
        ].includes(normalize(clean))
      )
        return speak(tr("Cancelled"), language);
      intent = x.intent;
      question = x.question;
    } else if (["expense", "task", "sell", "camera"].includes(intent)) {
      pending.current = { intent, question };
      Confirm(true);
      return speak(
        tr("Confirm this action?") +
          " " +
          question +
          ". " +
          tr("Say yes or no."),
        language,
      );
    }
    setMode("thinking");
    try {
      const context =
        (prefs.short
          ? "Answer in one or two short spoken sentences. "
          : "Give more detail. ") + history.current.slice(-6).join("\n");
      const r = await perform(
        question,
        intent,
        language,
        context,
        control.signal,
      );
      if (control.signal.aborted) return;
      if (intent === "ask") {
        history.current = [...history.current.slice(-4), question, r];
        if (prefs.memory) store("ag-talk-log-" + profile, history.current);
      }
      if (
        intent.startsWith("page") ||
        intent.startsWith("lang") ||
        ["sell", "camera", "services", "prices"].includes(intent)
      ) {
        end();
        return;
      }
      speak(r || tr("Done"), language);
    } catch (e: any) {
      if (!control.signal.aborted) {
        E(e.message);
        resume();
      }
    }
  }
  async function start() {
    const token = ++session.current;
    const valid = () => token === session.current;
    silence();
    unlockAudio();
    setMode("starting");
    E("");
    Settings(false);
    let stream: MediaStream | undefined, c: AudioContext | undefined;
    stop.current = () => {
      stream?.getTracks().forEach((tr) => tr.stop());
      if (c && c.state !== "closed") void c.close();
    };
    try {
      c = new AudioContext();
      await c.resume();
      if (!valid()) return;
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
      if (!valid()) {
        stream.getTracks().forEach((tr) => tr.stop());
        return;
      }
      await c.audioWorklet.addModule("/speech/capture.js");
      if (!valid()) return;
      const source = c.createMediaStreamSource(stream),
        node = new AudioWorkletNode(c, "mitra-input"),
        an = c.createAnalyser();
      an.fftSize = 512;
      an.smoothingTimeConstant = 0.24;
      source.connect(an);
      source.connect(node);
      node.connect(c.destination);
      const hz = c.sampleRate,
        frame = 2048 / hz,
        frequency = new Uint8Array(an.frequencyBinCount);
      let noise = 0.003,
        hot = 0,
        quiet = 0,
        started = false,
        blocks: Float32Array[] = [],
        bands: number[][] = [],
        idle = 0;
      active.current = true;
      resume();
      until.current = 0;
      node.port.onmessage = async ({ data }: { data: Float32Array }) => {
        if (!valid()) return;
        let energy = 0;
        for (const x of data) energy += x * x;
        const rms = Math.sqrt(energy / data.length);
        Meter(Math.min(1, rms * 12));
        const now = Date.now(),
          talking = state.current === "speaking";
        if (
          state.current === "editing" ||
          state.current === "thinking" ||
          state.current === "transcribing" ||
          now < until.current ||
          pausedRef.current
        ) {
          hot = 0;
          blocks = [];
          started = false;
          bands = [];
          idle = 0;
          return;
        }
        const loud =
          rms > Math.max(talking ? 0.095 : 0.009, noise * (talking ? 7 : 3.1));
        if (!started && !loud && !talking)
          noise = 0.96 * noise + 0.04 * Math.min(rms, 0.045);
        if (!started && state.current === "listening" && (idle += frame) > 32) {
          setMode("wake");
          idle = 0;
        }
        blocks.push(data);
        if (!started && blocks.length > Math.ceil(0.35 / frame)) blocks.shift();
        hot = loud ? hot + frame : 0;
        if (!started && hot > (talking ? 0.26 : 0.1)) {
          if (talking) {
            interrupt();
            until.current = 0;
          }
          started = true;
          quiet = 0;
          idle = 0;
        }
        if (!started) return;
        if (loud) {
          an.getByteFrequencyData(frequency);
          const vec = [];
          let norm = 0;
          for (let k = 1; k < 48; k += 2) {
            const n = Math.max(frequency[k], frequency[k + 1]) ** 3;
            vec.push(n);
            norm += n * n;
          }
          bands.push(vec.map((n) => n / (Math.sqrt(norm) || 1)));
        }
        quiet = loud ? 0 : quiet + frame;
        if (
          quiet < (state.current === "wake" ? 0.62 : 1.26) &&
          blocks.length * frame < 29.7
        )
          return;
        const audio = blocks,
          features = bands;
        blocks = [];
        bands = [];
        started = false;
        hot = 0;
        quiet = 0;
        if (features.length * frame < 0.14) return;
        if (state.current === "wake") {
          if (
            wakePrint.current.length &&
            distance(features, wakePrint.current) < 0.21
          ) {
            speak(current.current.t("How can I help?"), current.current.lang);
          }
          return;
        }
        setMode("transcribing");
        const control = new AbortController();
        req.current = control;
        try {
          const clip = await recording(audio, hz);
          if (!valid() || control.signal.aborted) return;
          const result = await api(
            "ai",
            {
              task: "transcribe",
              lang: current.current.lang,
              auto: current.current.prefs.auto,
              context: "",
              question: "",
              audio: clip,
            },
            control.signal,
          );
          if (!valid() || control.signal.aborted) return;
          if (
            wake.test(result.answer) &&
            normalize(result.answer.replace(wake, "")) === ""
          )
            wakePrint.current = features;
          await handle(result.answer, result.language);
        } catch (e: any) {
          if (valid() && !control.signal.aborted) {
            E(e.message);
            resume();
          }
        }
      };
    } catch {
      if (valid()) {
        reset();
        E("Check microphone access and language support.");
      }
    }
  }
  const stateNames: Record<string, string> = {
    ready: "Ready",
    starting: "Connecting…",
    listening: "Listening",
    wake: wakePrint.current.length ? "Waiting for Hey Mitra" : "Resume",
    editing: "Review your question, then tap Send.",
    thinking: "Thinking",
    transcribing: "Transcribing…",
    speaking: "Speaking",
  };
  const actions = ["Morning briefing", "Weather", "Crop Doctor", "Market"];
  return (
    <dialog ref={dialog} className="hands" onCancel={end}>
      <div className="between">
        <button
          className="icon"
          aria-label={t("Voice settings")}
          onClick={() => {
            reset();
            Settings(!settings);
          }}
        >
          <Settings2 />
        </button>
        <b>Hey Mitra</b>
        <button className="icon" aria-label={t("Close")} onClick={end}>
          <X />
        </button>
      </div>
      {settings ? (
        <section className="voiceSettings">
          {["auto", "short", "memory"].map((key, i) => (
            <label className="task" key={key}>
              {t(
                [
                  "Automatic language",
                  "Short answers",
                  "Remember conversation",
                ][i],
              )}
              <input
                type="checkbox"
                checked={prefs[key]}
                onChange={(e) => {
                  update(key, e.target.checked);
                  if (key === "memory" && !e.target.checked)
                    localStorage.removeItem("ag-talk-log-" + profile);
                }}
              />
            </label>
          ))}
          <button
            className="light"
            onClick={() => {
              history.current = [];
              localStorage.removeItem("ag-talk-log-" + profile);
              Q("");
              A("");
              last.current = "";
            }}
          >
            {t("Clear memory")}
          </button>
          <button className="primary" onClick={() => Settings(false)}>
            {t("Done")}
          </button>
        </section>
      ) : (
        <>
          <button
            className={"orb " + mode}
            aria-label={t(
              mode === "ready"
                ? "Enable microphone"
                : mode === "wake"
                  ? "Resume"
                  : "Tap to interrupt",
            )}
            onClick={() =>
              mode === "ready"
                ? start()
                : mode === "speaking"
                  ? interrupt()
                  : mode === "wake"
                    ? resume()
                    : reset()
            }
          >
            {mode === "speaking" ? (
              <Volume2 />
            ) : mode === "thinking" || mode === "transcribing" ? (
              <LoaderCircle className="spin" />
            ) : (
              <Mic />
            )}
          </button>
          <div className="waves">
            {Array.from({ length: 25 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    4 + level * 38 * (0.3 + 0.7 * Math.abs(Math.cos(i * 11))),
                }}
              />
            ))}
          </div>
          <h2 role="status">{t(stateNames[mode])}</h2>
          <p>
            {mode === "ready"
              ? t(
                  "Your microphone stays on during this session. Spoken requests are sent for transcription. Close this panel to stop.",
                )
              : mode === "wake" && !wakePrint.current.length
                ? t("Enable microphone")
                : t("Say Hey Mitra, then ask a question.")}
          </p>
          {mode === "editing" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) {
                  unlockAudio();
                  A("");
                  last.current = "";
                  void handle(draft);
                }
              }}
            >
              <textarea
                autoFocus
                required
                rows={3}
                aria-label={t("Edit")}
                value={draft}
                onChange={(e) => D(e.target.value)}
              />
              <div className="row wrap">
                <button type="button" className="light" onClick={resume}>
                  {t("Cancel")}
                </button>
                <button className="primary" disabled={!draft.trim()}>
                  {t("Send")}
                </button>
              </div>
            </form>
          ) : (
            q && (
              <div className="heard">
                {q}{" "}
                <button
                  className="light"
                  disabled={mode === "transcribing" || mode === "thinking"}
                  onClick={() => {
                    interrupt();
                    pending.current = null;
                    Confirm(false);
                    D(q);
                    setMode("editing");
                  }}
                >
                  {t("Edit")}
                </button>
              </div>
            )
          )}
          {answer && <div className="spoken">{answer}</div>}
          {error && <div className="notice">{t(error)}</div>}
          {mode === "editing" ? null : confirm ? (
            <div className="row wrap">
              {["Yes", "No"].map((x) => (
                <button
                  key={x}
                  className="light"
                  onClick={() => {
                    interrupt();
                    handle(x);
                  }}
                >
                  {t(x)}
                </button>
              ))}
            </div>
          ) : (
            <div className="pills">
              {actions.map((v, i) => (
                <button
                  key={v}
                  disabled={mode === "thinking" || mode === "transcribing"}
                  onClick={() => {
                    interrupt();
                    handle(t(v));
                  }}
                >
                  {t(v)}
                </button>
              ))}
            </div>
          )}
          <div className="row wrap">
            {mode === "ready" ? (
              <button className="primary" onClick={start}>
                <Mic size={19} />
                {t("Enable microphone")}
              </button>
            ) : (
              <button className="light" onClick={end}>
                <MicOff size={18} />
                {t("End session")}
              </button>
            )}
            {mode === "speaking" ? (
              <>
                <button
                  className="icon"
                  aria-label={t(paused ? "Resume" : "Pause")}
                  onClick={() => {
                    pauseVoice(!paused);
                    pausedRef.current = !paused;
                    PauseAudio(!paused);
                  }}
                >
                  {paused ? <Play /> : <Pause />}
                </button>
                <button className="light" onClick={interrupt}>
                  {t("Stop")}
                </button>
              </>
            ) : (
              mode !== "editing" &&
              mode !== "thinking" &&
              mode !== "transcribing" &&
              last.current && (
                <button
                  className="icon"
                  aria-label={t("Replay")}
                  onClick={() => speak(last.current)}
                >
                  <RotateCcw />
                </button>
              )
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
