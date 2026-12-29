const cacheKey = "agro-voice-2";
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(cacheKey);
      const r = await fetch("/");
      if (r.ok && !r.redirected) {
        await c.put("/", r.clone());
        const html = await r.text();
        const files = [
          ...html.matchAll(/(?:src|href)="(\/[^"]+\.(?:js|css))"/g),
        ].map((x) => x[1]);
        await Promise.allSettled(
          [
            ...new Set([
              ...files,
              "/dm.woff2",
              "/speech/capture.js",
              "/speech/encode.mjs",
              "/speech/mp3.mjs",
              ...[
                "en",
                "te",
                "hi",
                "ta",
                "kn",
                "ml",
                "mr",
                "bn",
                "gu",
                "pa",
                "or",
                "as",
              ].map((c) => "/speech/intro-" + c + ".mp3"),
              ...[
                "bengali",
                "devanagari",
                "gujarati",
                "gurmukhi",
                "kannada",
                "malayalam",
                "oriya",
                "tamil",
                "telugu",
              ].map((n) => "/fonts/" + n + ".woff2"),
              "/favicon.svg",
              "/farm.webp",
              "/icons.webp",
              "/manifest.webmanifest",
              "/icon192.png",
              "/icon512.png",
            ]),
          ].map((x) => c.add(x)),
        );
      }
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.delete("agro-v1"),
      caches.delete("agro-v2"),
      caches.delete("agro-voice-1"),
      caches.delete("agro-languages-1"),
    ]),
  ),
);
self.addEventListener("fetch", (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (r.method !== "GET") return;
  if (
    u.origin === location.origin &&
    u.pathname === "/" &&
    r.mode === "navigate"
  ) {
    e.respondWith(
      (async () => {
        try {
          const res = await fetch(r);
          if (res.ok && !res.redirected)
            await (await caches.open(cacheKey)).put("/", res.clone());
          return res;
        } catch {
          return (await caches.match("/")) || Response.error();
        }
      })(),
    );
    return;
  }
  if (
    !(
      (u.origin === location.origin &&
        /\.(js|mjs|mp3|data|bin|css|woff2|webp|svg|png|webmanifest)$/.test(
          u.pathname,
        )) ||
      u.href.startsWith(
        "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/",
      ) ||
      u.href.startsWith(
        "https://huggingface.co/onnx-community/mobilenet_v2_1.0_224-plant-disease-identification-ONNX/",
      )
    )
  )
    return;
  e.respondWith(
    (async () => {
      const c = await caches.open(cacheKey);
      const hit = await c.match(r);
      if (hit) return hit;
      const res = await fetch(r);
      if (
        (res.ok && res.status !== 206 && !res.redirected) ||
        (res.ok && u.hostname === "huggingface.co")
      )
        await c.put(r, res.clone());
      return res;
    })(),
  );
});
