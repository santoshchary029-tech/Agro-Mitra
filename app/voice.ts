// The playback context is opened from a tap, before any async requests on iOS.
let output: AudioContext | undefined;
let engine: Worker | undefined;
let serial = 0;
let cancelCurrent: (() => void) | undefined;
export function silence() {
  cancelCurrent?.();
  cancelCurrent = undefined;
}
export function pauseVoice(paused: boolean) {
  if (paused) {
    window.speechSynthesis?.pause();
    void output?.suspend();
  } else {
    window.speechSynthesis?.resume();
    void output?.resume();
  }
}
function context() {
  const A = window.AudioContext || (window as any).webkitAudioContext;
  if (!output || output.state === "closed") output = new A() as AudioContext;
  if (output.state !== "running") void output.resume().catch(() => {});
  return output;
}
export function unlockAudio() {
  try {
    context();
  } catch {}
}
export function say(
  text: string,
  tag: string,
  rate: number,
  done: () => void,
  fail: () => void,
  intro = false,
  started?: () => void,
) {
  silence();
  const code = tag.split("-")[0];
  const id = ++serial;
  let cancelled = false,
    source: AudioBufferSourceNode | undefined,
    timer = 0;
  const controller = new AbortController();
  const clean = () => {
    clearTimeout(timer);
    if (engine && id === serial) {
      engine.onmessage = null;
      engine.onerror = null;
    }
  };
  function finish() {
    if (!cancelled) {
      clean();
      done();
    }
  }
  function error() {
    if (!cancelled) {
      clean();
      fail();
    }
  }
  function play(ctx: AudioContext, buffer: AudioBuffer, tempo = 1) {
    if (cancelled) return;
    clean();
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = tempo;
    source.connect(ctx.destination);
    source.onended = finish;
    source.start();
    started?.();
  }
  const simple = text
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[*#_\x60]/g, "")
    .replace(/(\d)\s*°C\b/g, "$1 degrees Celsius")
    .trim();
  let native = false;
  function preferDevice() {
    try {
      const engine = window.speechSynthesis;
      const voices = engine
        ?.getVoices()
        .filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === code);
      const choice = localStorage.getItem("mitra-voice-" + code);
      if (!voices?.length || choice === "builtin") return false;
      const v =
        voices.find((v) => v.name === choice) ||
        voices.find((v) => v.lang.toLowerCase() === tag.toLowerCase()) ||
        voices[0];
      const u = new SpeechSynthesisUtterance(simple);
      u.lang = tag;
      u.voice = v;
      u.rate = rate;
      let heard = false;
      const fallback = () => {
        if (heard || cancelled || !native) return;
        native = false;
        clearTimeout(timer);
        engine.cancel();
        void start();
      };
      u.onstart = () => {
        heard = true;
        clearTimeout(timer);
        started?.();
      };
      u.onend = () => {
        if (native) finish();
      };
      u.onerror = () => {
        if (heard) error();
        else fallback();
      };
      native = true;
      timer = window.setTimeout(fallback, 2500);
      engine.resume();
      engine.speak(u);
      return true;
    } catch {
      return false;
    }
  }
  function installed() {
    if (cancelled) return;
    try {
      const s = window.speechSynthesis;
      const match = s
        ?.getVoices()
        .find((v) => v.lang.toLowerCase().split(/[-_]/)[0] === code);
      if (!match) return error();
      native = true;
      const u = new SpeechSynthesisUtterance(simple);
      u.voice = match;
      u.lang = tag;
      u.rate = rate;
      u.onend = finish;
      u.onerror = error;
      u.onstart = () => started?.();
      s.speak(u);
    } catch {
      error();
    }
  }
  async function start() {
    try {
      const ctx = context();
      const failed = () => {
        if (cancelled) return;
        clean();
        engine?.terminate();
        engine = undefined;
        installed();
      };
      if (intro && rate === 1) {
        try {
          const r = await fetch("/speech/intro-" + code + ".mp3", {
            signal: controller.signal,
          });
          if (r.ok) {
            const buf = await ctx.decodeAudioData(await r.arrayBuffer());
            play(ctx, buf, rate);
            return;
          }
        } catch {}
      }
      if (cancelled) return;
      engine ??= new Worker("/speech/read.mjs", { type: "module" });
      timer = window.setTimeout(failed, 30000);
      engine.onerror = failed;
      engine.onmessage = ({ data }) => {
        if (data.id !== id || cancelled) return;
        if (!data.pcm?.length) return failed();
        try {
          const buffer = ctx.createBuffer(1, data.pcm.length, data.hz);
          buffer.copyToChannel(data.pcm, 0);
          play(ctx, buffer);
        } catch {
          failed();
        }
      };
      engine.postMessage({ id, text: simple, code, rate });
    } catch {
      installed();
    }
  }
  if (!preferDevice()) void start();
  return (cancelCurrent = () => {
    if (cancelled) return;
    cancelled = true;
    clean();
    controller.abort();
    if (native) window.speechSynthesis?.cancel();
    try {
      source?.stop();
    } catch {}
  });
}
