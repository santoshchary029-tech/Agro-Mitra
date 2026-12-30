"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, Square, LoaderCircle, X } from "lucide-react";
import { api } from "./farm";

// Mix down to mono in the worklet, then average samples to 16 kHz before encoding on a separate thread.
export async function recording(blocks: Float32Array[], rate: number) {
  const src = new Float32Array(blocks.length * 2048);
  blocks.forEach((a, i) => src.set(a, i * 2048));
  const size = Math.min(480000, Math.floor((src.length * 16000) / rate));
  const bytes = new Uint8Array(44 + 2 * size),
    view = new DataView(bytes.buffer);
  const str = (s: string, i: number) =>
    bytes.set(new TextEncoder().encode(s), i);
  const u16 = (i: number, n: number) => view.setUint16(i, n, true);
  const u32 = (i: number, n: number) => view.setUint32(i, n, true);
  str("RIFF", 0);
  u32(4, bytes.length - 8);
  str("WAVEfmt ", 8);
  u32(16, 16);
  u16(20, 1);
  u16(22, 1);
  u32(24, 16000);
  u32(28, 32000);
  u16(32, 2);
  u16(34, 16);
  str("data", 36);
  u32(40, size * 2);
  let pos = 0,
    peak = 0;
  for (let i = 0; i < size; i++) {
    const end = Math.min(src.length, Math.round(((i + 1) * rate) / 16000));
    const count = end - pos;
    let sum = 0;
    while (pos < end) sum += src[pos++];
    const v = Math.min(1, Math.max(-1, sum / (count || 1)));
    peak = Math.max(peak, Math.abs(v));
    view.setInt16(44 + i * 2, Math.round(v * 32767), true);
  }
  if (size < 5000 || peak < 0.001)
    throw Error("I couldn't hear a question. Please try again.");
  let payload: Uint8Array = bytes;
  try {
    payload = await new Promise<Uint8Array>((resolve, reject) => {
      const worker = new Worker("/speech/encode.mjs", { type: "module" });
      const timeout = window.setTimeout(() => {
        worker.terminate();
        reject();
      }, 8000);
      worker.onerror = () => {
        clearTimeout(timeout);
        worker.terminate();
        reject();
      };
      worker.onmessage = (e) => {
        clearTimeout(timeout);
        worker.terminate();
        if (e.data?.length) resolve(e.data);
        else reject();
      };
      worker.postMessage(new Int16Array(bytes.buffer, 44, size));
    });
  } catch {
    /* WAV remains usable if the optional encoder cannot load. */
  }
  let binary = "";
  for (let i = 0; i < payload.length; i += 8192)
    binary += String.fromCharCode(...payload.subarray(i, i + 8192));
  return btoa(binary);
}
export default function Microphone({
  lang,
  t,
  close,
  submit,
}: {
  lang: string;
  t: (key: string) => string;
  close: () => void;
  submit: (s: string) => void;
}) {
  const [phase, set] = useState("ready"),
    [secs, tick] = useState(0),
    [problem, warn] = useState("");
  const dialog = useRef<HTMLDialogElement>(null),
    ctx = useRef<AudioContext | null>(null),
    stream = useRef<MediaStream | null>(null),
    timer = useRef(0),
    chunks = useRef<Float32Array[]>([]),
    gone = useRef(false),
    active = useRef(false),
    pending = useRef(""),
    request = useRef<AbortController | null>(null);
  function release() {
    active.current = false;
    window.clearInterval(timer.current);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    void ctx.current?.close().catch(() => {});
    ctx.current = null;
  }
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    gone.current = false;
    function hide() {
      if (document.hidden) {
        gone.current = true;
        release();
        close();
      }
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      gone.current = true;
      release();
      pending.current = "";
      chunks.current = [];
      request.current?.abort();
      d.close();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  async function finish() {
    if (!active.current) return;
    const rate = ctx.current!.sampleRate;
    release();
    set("busy");
    try {
      const audio = await recording(chunks.current, rate);
      chunks.current = [];
      if (gone.current) return;
      pending.current = audio;
      await sendClip();
    } catch (e: any) {
      if (!gone.current) {
        warn(e.message);
        set("ready");
      }
    }
  }
  async function sendClip() {
    warn("");
    set("busy");
    try {
      const audio = pending.current;
      request.current = new AbortController();
      const result = await api(
        "ai",
        { task: "transcribe", lang, question: "", context: "", audio },
        request.current.signal,
      );
      if (!gone.current) {
        pending.current = "";
        submit(result.answer);
      }
    } catch (e: any) {
      if (!gone.current) {
        warn(e.message);
        if (e.message === "I couldn\u0027t hear a question. Please try again.")
          pending.current = "";
        set(pending.current ? "retry" : "ready");
      }
    }
  }
  async function record() {
    pending.current = "";
    warn("");
    tick(0);
    if (!navigator.onLine)
      return warn(
        "An internet connection is needed to transcribe your question.",
      );
    set("request");
    try {
      const c = new AudioContext();
      ctx.current = c;
      await c.resume();
      if (gone.current) return;
      const audio = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
        video: false,
      });
      if (gone.current) {
        audio.getTracks().forEach((tr) => tr.stop());
        return;
      }
      stream.current = audio;
      await c.audioWorklet.addModule("/speech/capture.js");
      if (gone.current) return;
      const input = c.createMediaStreamSource(audio),
        rec = new AudioWorkletNode(c, "mitra-input");
      chunks.current = [];
      active.current = true;
      rec.port.onmessage = (e) => {
        if (active.current && chunks.current.length * 2048 < 30 * c.sampleRate)
          chunks.current.push(e.data);
      };
      input.connect(rec);
      rec.connect(c.destination);
      const start = Date.now();
      set("live");
      timer.current = window.setInterval(() => {
        const s = Math.floor((Date.now() - start) / 1000);
        tick(s);
        if (s >= 30) void finish();
      }, 250);
    } catch {
      release();
      if (!gone.current) {
        set("ready");
        warn("Check microphone access and language support.");
      }
    }
  }
  const live = phase === "live",
    waiting = phase === "busy" || phase === "request";
  return (
    <dialog
      ref={dialog}
      className="recorder"
      aria-labelledby="recTitle"
      onCancel={close}
    >
      <div className={"micBadge " + phase}>
        {waiting ? <LoaderCircle className="spin" /> : <Mic />}
      </div>
      <h2 id="recTitle">
        {t(
          live
            ? "Listening… Tap stop when finished."
            : phase === "busy"
              ? "Transcribing…"
              : "Record your question",
        )}
      </h2>
      {live && <strong>{"0:" + String(secs).padStart(2, "0")} / 0:30</strong>}
      <p>
        {t(
          "Recordings go to Gemini for transcription when you tap Stop or after 30 seconds. Cancel to discard.",
        )}
      </p>
      {problem && <p role="alert">{t(problem)}</p>}
      <div className="row wrap">
        <button className="light" type="button" onClick={close}>
          <X size={17} />
          {t("Cancel")}
        </button>
        {phase === "retry" && (
          <button
            className="primary retryAudio"
            type="button"
            onClick={sendClip}
          >
            {t("Try again")}
          </button>
        )}
        <button
          className={phase === "retry" ? "light" : "primary"}
          type="button"
          disabled={waiting}
          onClick={live ? finish : record}
        >
          {live ? <Square size={17} /> : <Mic size={17} />}
          {t(live ? "Stop recording" : "Start recording")}
        </button>
      </div>
    </dialog>
  );
}
