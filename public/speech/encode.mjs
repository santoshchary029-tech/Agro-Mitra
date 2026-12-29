// Separate unmodified LAME module, https://lame.sourceforge.net/
import { Mp3Encoder } from "./mp3.mjs";
self.onmessage = ({ data }) => {
  try {
    const enc = new Mp3Encoder(1, 16000, 40);
    const body = enc.encodeBuffer(data),
      tail = enc.flush();
    const output = new Uint8Array(body.length + tail.length);
    output.set(body);
    output.set(tail, body.length);
    self.postMessage(output, [output.buffer]);
  } catch {
    self.postMessage(null);
  }
};
