import { readFileSync } from "node:fs";
const app = (path) =>
  readFileSync(new URL("../app/" + path, import.meta.url), "utf8").replace(
    /^\uFEFF/,
    "",
  );
const dictionaries = {
  English: "Latin",
  Telugu: "Telugu",
  Hindi: "Devanagari",
  Tamil: "Tamil",
  Kannada: "Kannada",
  Malayalam: "Malayalam",
  Marathi: "Devanagari",
  Bengali: "Bengali",
  Gujarati: "Gujarati",
  Punjabi: "Gurmukhi",
  Odia: "Oriya",
  Assamese: "Bengali",
};
const keys = Object.keys(JSON.parse(app("English.json")));
const fail = (...msg) => {
  process.exitCode = 1;
  console.error(...msg);
};
for (const [name, script] of Object.entries(dictionaries)) {
  const data = JSON.parse(app(name + ".json"));
  const alphabet = new RegExp("\\p{Script=" + script + "}", "u");
  if (Object.keys(data).length !== keys.length) fail(name, "key count");
  for (const key of keys) {
    if (!data[key]?.trim()) fail(name, "missing", key);
    else if (!alphabet.test(data[key]) && !["PMFBY", "PMKSY"].includes(key))
      fail(name, "check script", key, data[key]);
  }
}
for (const file of ["page.tsx", "preferences.tsx", "farm.ts"]) {
  for (const [, key] of app(file).matchAll(
    /\b(?:t|btn|title|label)\(\s*"([^"]+)"/g,
  )) {
    if (!keys.includes(key)) fail(file, "missing literal", key);
  }
}
if (!process.exitCode)
  console.log(
    Object.keys(dictionaries).length,
    "languages passed,",
    keys.length,
    "strings per language",
  );
