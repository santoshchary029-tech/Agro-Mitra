"use client";
import React, { useEffect, useState } from "react";
import { get, store, uid, Entry, languages, schemes } from "./farm";
import { say } from "./voice";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
type Tr = (s: string) => string;
export function Planner({
  day,
  items,
  code,
  t,
  add,
}: {
  day: string;
  items: Entry[];
  code: string;
  t: Tr;
  add: (date: string, title: string) => void;
}) {
  const [date, D] = useState(day),
    [stage, S] = useState("Irrigation"),
    [crop, C] = useState("");
  const start = new Date(date.slice(0, 7) + "-01T12:00:00"),
    year = start.getFullYear(),
    month = start.getMonth(),
    count = new Date(year, month + 1, 0).getDate();
  function move(i: number) {
    D(new Date(Date.UTC(year, month + i, 1)).toISOString().slice(0, 10));
  }
  return (
    <section className="split">
      <div className="panel">
        <div className="between">
          <button aria-label={t("Previous month")} onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <h2>
            {start.toLocaleDateString(code, { month: "long", year: "numeric" })}
          </h2>
          <button aria-label={t("Next month")} onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
        <div className="calDays">
          {Array.from({ length: 7 }, (_, i) => (
            <small key={"w" + i}>
              {new Date(2026, 2, 1 + i).toLocaleDateString(code, {
                weekday: "short",
              })}
            </small>
          ))}
          {Array.from({ length: count }, (_, i) => {
            const s = date.slice(0, 8) + String(i + 1).padStart(2, "0");
            return (
              <button
                key={i}
                className={
                  s === date ? "selectedDate" : s === day ? "today" : ""
                }
                style={!i ? { gridColumnStart: start.getDay() + 1 } : {}}
                onClick={() => D(s)}
              >
                {i + 1}
                {items.some((e) => e.kind === "Task" && e.date === s) && <i />}
              </button>
            );
          })}
        </div>
      </div>
      <div className="panel">
        <h2>{date}</h2>
        {items
          .filter((e) => e.kind === "Task" && e.date === date)
          .map((x) => (
            <p key={x.id}>
              {x.done ? "✓ " : "• "}
              {x.title}
            </p>
          ))}
        <label>
          {t("Crop")}
          <input
            value={crop}
            onChange={(e) => C(e.target.value)}
            maxLength={100}
          />
        </label>
        <label>
          {t("Crop stage")}
          <select value={stage} onChange={(e) => S(e.target.value)}>
            {["Sowing", "Irrigation", "Fertilizing", "Harvest"].map((k) => (
              <option key={k} value={k}>
                {t(k)}
              </option>
            ))}
          </select>
        </label>
        <button
          className="primary"
          onClick={() =>
            add(date, [crop, t(stage)].filter(Boolean).join(" · "))
          }
        >
          <Plus />
          {t("Add to calendar")}
        </button>
      </div>
    </section>
  );
}
export function Family({
  t,
  code,
  brief,
  day,
  rate,
}: {
  t: Tr;
  code: string;
  brief: string;
  day: string;
  rate: number;
}) {
  const [profiles, P] = useState<any[]>(
      () => get("ag-persons") || [{ id: "", name: t("Farmer") }],
    ),
    [name, N] = useState(""),
    [voices, V] = useState<SpeechSynthesisVoice[]>([]),
    [alerts, A] = useState(
      () => get("ag-notify") || { on: false, from: "20:00", to: "07:00" },
    );
  const who = get("ag-person") || "",
    key = "mitra-voice-" + code.split("-")[0];
  const [choice, Choose] = useState(localStorage.getItem(key) || "");
  useEffect(() => {
    const s = window.speechSynthesis;
    function refresh() {
      V(
        s
          ?.getVoices()
          .filter((v) => v.lang.split("-")[0] === code.split("-")[0]) || [],
      );
    }
    refresh();
    s?.addEventListener("voiceschanged", refresh);
    return () => s?.removeEventListener("voiceschanged", refresh);
  }, [code]);
  function save(x: any) {
    A(x);
    store("ag-notify", x);
  }
  return (
    <>
      <section className="panel">
        <h2>{t("Family profiles")}</h2>
        {profiles.map((x) => (
          <button
            className={"task full " + (x.id === who ? "light" : "")}
            key={x.id}
            onClick={() => {
              store("ag-person", x.id);
              location.reload();
            }}
          >
            {x.name}
            {x.id === who ? " ✓" : ""}
          </button>
        ))}
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            const a = profiles.concat({ id: uid(), name: name.trim() });
            P(a);
            store("ag-persons", a);
            N("");
          }}
        >
          <input
            required
            maxLength={50}
            placeholder={t("Name this profile")}
            value={name}
            onChange={(e) => N(e.target.value)}
          />
          <button className="light">{t("Add profile")}</button>
        </form>
      </section>
      <section className="panel">
        <h2>{t("Voice settings")}</h2>
        <label>
          {t("Choose a voice")}
          <select
            key={code}
            value={localStorage.getItem(key) || ""}
            onChange={(e) => {
              localStorage.setItem(key, e.target.value);
              Choose(e.target.value);
              V([...voices]);
            }}
          >
            <option value="">{t("Use device voice")}</option>
            <option value="builtin">{t("Built-in voice")}</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.name}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <button
          className="light"
          onClick={() =>
            say(
              brief,
              code,
              rate,
              () => {},
              () => {},
            )
          }
        >
          {t("Morning briefing")}
        </button>
        <label className="task">
          {t("Voice alerts")}
          <input
            type="checkbox"
            checked={alerts.on}
            onChange={(e) => {
              save({ ...alerts, on: e.target.checked });
              if (
                e.target.checked &&
                "Notification" in window &&
                Notification.permission === "default"
              )
                Notification.requestPermission();
            }}
          />
        </label>
        {alerts.on && (
          <>
            <h3>{t("Quiet hours")}</h3>
            {["from", "to"].map((k, i) => (
              <label key={k}>
                {t(i ? "End time" : "Start time")}
                <input
                  type="time"
                  value={alerts[k]}
                  onChange={(e) => save({ ...alerts, [k]: e.target.value })}
                />
              </label>
            ))}
          </>
        )}
      </section>
    </>
  );
}
export function Finance({ t, ask }: { t: Tr; ask: (s: string) => void }) {
  return (
    <div className="panel">
      <h2>{t("Loan and insurance help")}</h2>
      {[5, 1].map((i) => (
        <div className="task" key={i}>
          <a
            className="link"
            target="_blank"
            rel="noreferrer"
            href={schemes[i][3]}
          >
            {t(schemes[i][1])} · {schemes[i][0]}
          </a>
          <button
            className="light"
            onClick={() => ask(t("Learn more") + " · " + schemes[i][0])}
          >
            {t("Ask Mitra")}
          </button>
        </div>
      ))}
    </div>
  );
}
