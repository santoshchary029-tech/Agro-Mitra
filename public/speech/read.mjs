// Lazy-loaded independent speech synthesizer. All text stays in the browser.
import init from "./engine.mjs";
const ready = init().then((m) => new m.eSpeakNGWorker());
self.onmessage = async ({ data: { text, code, rate, id } }) => {
  try {
    const voice = await ready;
    if (voice.set_voice(code) !== 0) throw Error("language");
    voice.set_rate(Math.round(150 * rate));
    const blocks = [];
    voice.synthesize(text, (chunk) => {
      if (chunk.length) blocks.push(chunk);
    });
    const n = blocks.reduce((s, b) => s + b.length, 0);
    if (!n) throw Error("empty");
    const pcm = new Float32Array(n);
    let p = 0;
    for (const block of blocks) for (const s of block) pcm[p++] = s / 32768;
    self.postMessage({ id, pcm, hz: voice.get_samplerate() }, [pcm.buffer]);
  } catch {
    self.postMessage({ id, error: true });
  }
};
