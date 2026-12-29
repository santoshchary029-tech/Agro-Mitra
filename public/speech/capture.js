// Batch the first microphone channel. No audio is routed to the speakers.
class Input extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buf = new Float32Array(2048);
    this.at = 0;
  }
  process(inputs) {
    const channel = inputs[0]?.[0];
    if (channel)
      for (const sample of channel) {
        this.buf[this.at++] = sample;
        if (this.at === this.buf.length) {
          this.port.postMessage(this.buf);
          this.at = 0;
        }
      }
    return true;
  }
}
registerProcessor("mitra-input", Input);
