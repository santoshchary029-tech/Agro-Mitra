"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  ShoppingBasket,
  Store,
  Plus,
  ShoppingBag,
  Tractor,
  ChartNoAxesCombined,
  Users,
  RefreshCw,
  Phone,
  MessageCircle,
  X,
  Upload,
  MapPin,
  Search,
  UserCircle,
  Check,
  Camera,
} from "lucide-react";
import { deviceKey, readFile, api } from "./farm";
const categories = [
  "Produce",
  "Equipment rental",
  "Transport",
  "Farm labour",
  "Farm supplies",
  "Expert consultation",
];
const roles = ["Farmer", "Buyer", "Wholesaler", "Service provider"];
const units = [
  "Kilogram",
  "Quintal",
  "Tonne",
  "Bag",
  "Crate",
  "Litre",
  "Per day",
  "Per hour",
  "Per trip",
  "Per item",
];
const tabs = [
  "Market",
  "Services",
  "My listings",
  "Orders",
  "Prices",
  "Community",
];
const icons = [
  ShoppingBasket,
  Tractor,
  Store,
  ShoppingBag,
  ChartNoAxesCombined,
  Users,
];
const money = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const scripts = new Map<string, Promise<void>>();
function script(src: string) {
  if (!scripts.has(src))
    scripts.set(
      src,
      new Promise((resolve, reject) => {
        const el = document.createElement("script");
        el.src = src;
        el.onload = () => resolve();
        el.onerror = reject;
        document.head.appendChild(el);
      }),
    );
  return scripts.get(src)!;
}
let auth: any;
async function firebase(config: any) {
  if (!auth) {
    for (const s of ["app", "auth"])
      await script(
        "https://www.gstatic.com/firebasejs/11.10.0/firebase-" +
          s +
          "-compat.js",
      );
    const f = (window as any).firebase;
    if (!f.apps.length) f.initializeApp(config);
    auth = f.auth();
    await auth.authStateReady();
  }
  return auth;
}
async function request(body?: any, query = "") {
  const headers: Record<string, string> = {
    "X-Agro-Device": deviceKey(),
    "content-type": "application/json",
  };
  if (auth?.currentUser)
    headers["X-Firebase"] = await auth.currentUser.getIdToken();
  const r = await fetch("/api/market" + query, {
    cache: "no-store",
    headers,
    method: body ? "POST" : "GET",
    body: body ? JSON.stringify(body) : undefined,
  });
  const d: any = await r.json();
  if (!r.ok) throw Error(d.error || "Please try again.");
  return d;
}
export default function Market({
  t,
  area,
  lang,
  start,
  seed,
}: {
  t: (s: string) => string;
  area: string;
  lang: string;
  start: number;
  seed: string;
}) {
  const [tab, T] = useState(start),
    [data, D] = useState<any>(),
    [dialog, M] = useState(""),
    [err, E] = useState(""),
    [busy, B] = useState(false),
    [query, Q] = useState(""),
    [category, C] = useState(""),
    [selected, S] = useState<any>(),
    [photo, P] = useState(""),
    [grade, G] = useState(""),
    [sms, H] = useState<any>(),
    [phone, F] = useState(""),
    [code, V] = useState(""),
    [reply, R] = useState(""),
    [name, N] = useState(seed);
  const modal = useRef<HTMLDialogElement>(null),
    captcha = useRef<any>(null);
  async function refresh() {
    let x = await request();
    if (x.firebase && !auth) {
      const a = await firebase(x.firebase);
      if (a.currentUser) x = await request();
    }
    D(x);
  }
  async function run(fn: () => Promise<any>) {
    if (busy) return;
    E("");
    B(true);
    try {
      await fn();
    } catch (e: any) {
      E(e.message?.length < 100 ? e.message : "Please try again.");
    } finally {
      B(false);
    }
  }
  useEffect(() => {
    void run(refresh);
    const timer = setInterval(() => {
      if (!document.hidden) refresh().catch(() => {});
    }, 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (dialog) modal.current?.showModal();
    else modal.current?.close();
  }, [dialog]);
  const me = data?.me;
  const used = useRef(false),
    continuation = useRef("");
  useEffect(() => {
    if (data && seed && !used.current) {
      used.current = true;
      if (me?.role !== "Buyer") open("sell");
    }
  }, [data, seed]);
  function open(d: string, x?: any) {
    E("");
    P("");
    G("");
    S(x);
    continuation.current = !me && d !== "account" ? d : "";
    M(!me && d !== "account" ? "account" : d);
  }
  function change(i: number) {
    T(i);
    Q("");
    C("");
    M("");
    E("");
  }
  async function send(body: any, go = tab) {
    await request(body);
    await refresh();
    change(go);
    if (body.op === "join" && continuation.current) {
      const next = continuation.current;
      continuation.current = "";
      if (next !== "sell" || body.role !== "Buyer") M(next);
    }
  }
  const action = (op: string, id: string) => run(() => send({ op, id }));
  const button = (s: string, click: () => void, c = "light") => (
    <button type="button" className={c} disabled={busy} onClick={click}>
      {t(s)}
    </button>
  );
  const field = (
    label: string,
    key: string,
    value = "",
    type = "text",
    props: any = {},
  ) => (
    <label>
      {t(label)}
      <input
        required
        maxLength={85}
        name={key}
        defaultValue={value}
        type={type}
        {...props}
      />
    </label>
  );
  const select = (label: string, key: string, values: string[], v?: string) => (
    <label>
      {t(label)}
      <select name={key} defaultValue={v}>
        {values.map((x) => (
          <option key={x} value={x}>
            {t(x)}
          </option>
        ))}
      </select>
    </label>
  );
  const form = (
    submit: (x: any) => Promise<any>,
    children: React.ReactNode,
    label: string,
  ) => (
    <form
      className="formGrid"
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget;
        void run(async () => {
          await submit(Object.fromEntries(new FormData(f)));
          f.reset();
        });
      }}
    >
      {children}
      <button className="primary wide" disabled={busy}>
        {t(busy ? "Working…" : label)}
      </button>
    </form>
  );
  const alert = err && (
    <div className="notice" role="alert">
      {t(err)}
    </div>
  );
  async function pay(x: any) {
    const config = await request({ op: "checkout", id: x.id });
    await script("https://checkout.razorpay.com/v1/checkout.js");
    const checkout = new (window as any).Razorpay({
      key: config.key,
      order_id: config.order,
      amount: config.amount,
      currency: "INR",
      name: "AgroMitra",
      description: x.crop,
      handler: () => action("verify", x.id),
    });
    checkout.open();
  }
  const links = (x: any) =>
    x.phone && (
      <div className="row wrap contacts">
        <a className="light btn" href={"tel:+91" + x.phone}>
          <Phone size={16} />
          {t("Call")}
        </a>
        <a
          className="light btn"
          href={
            "https://wa.me/91" +
            x.phone +
            "?text=" +
            encodeURIComponent("AgroMitra · " + x.crop)
          }
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle size={17} />
          WhatsApp
        </a>
      </div>
    );
  const list = (data?.items || []).filter(
    (x: any) =>
      (tab === 2
        ? x.mine
        : tab === 1
          ? x.category !== "Produce" && x.state === "open"
          : x.state === "open") &&
      (!category || category === x.category) &&
      [x.crop, x.area, x.name, t(x.category)]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const account = data?.preview || auth?.currentUser;
  return (
    <section className="market">
      <div className="marketHero">
        <div>
          <small>
            {data?.preview ? t("Local preview") : t("Buy and sell")}
          </small>
          <h2>{t("Farm market")}</h2>
          <p>
            {t("List your harvest, get orders and contact buyers directly.")}
          </p>
          <div className="row wrap">
            {me?.role !== "Buyer" && (
              <button
                className="primary"
                disabled={!data}
                onClick={() => open("sell")}
              >
                <Plus size={19} />
                {t(
                  tab === 1 || me?.role === "Service provider"
                    ? "List a service"
                    : "Sell produce",
                )}
              </button>
            )}
            <button
              className="light"
              disabled={!data}
              onClick={() => open("account")}
            >
              <UserCircle size={18} />
              {me?.name || t("Sign in")}
            </button>
          </div>
        </div>
        <div className="marketArt" aria-hidden="true">
          <span className="art pos2" />
        </div>
      </div>
      <div className="mTabs">
        {tabs.map((s, i) => {
          const I = icons[i];
          return (
            <button
              type="button"
              key={s}
              className={tab === i ? "chosenTab" : ""}
              onClick={() => change(i)}
            >
              <I size={18} />
              {t(s)}
              {i === 3 && data?.orders?.length > 0
                ? " (" + data.orders.length + ")"
                : ""}
            </button>
          );
        })}
        <button title={t("Refresh market")} onClick={() => run(refresh)}>
          <RefreshCw size={17} />
        </button>
      </div>
      {!dialog && alert}
      {!data ? (
        <p>{t("Connecting…")}</p>
      ) : (
        <>
          {tab < 3 && (
            <>
              <div className="marketSearch">
                <label>
                  <Search size={19} />
                  <input
                    type="search"
                    value={query}
                    placeholder={t("Search by crop or location")}
                    onChange={(e) => Q(e.target.value)}
                  />
                </label>
                <select
                  aria-label={t("All categories")}
                  value={category}
                  onChange={(e) => C(e.target.value)}
                >
                  <option value="">{t("All categories")}</option>
                  {categories.slice(tab === 1 ? 1 : 0).map((c) => (
                    <option key={c} value={c}>
                      {t(c)}
                    </option>
                  ))}
                </select>
              </div>
              {!list.length && (
                <div className="panel emptyMarket">
                  <ShoppingBasket size={40} />
                  <h2>
                    {t(
                      query || category
                        ? "No matching results"
                        : "No listings here yet",
                    )}
                  </h2>
                  <p>{t("Post the first listing or change the search.")}</p>
                  {!me && button("Create profile", () => open("account"))}
                </div>
              )}
              <div className="marketCards">
                {list.map((x: any) => (
                  <article key={x.id} className="panel listing">
                    {x.photo && x.state === "open" ? (
                      <img
                        src={"/api/market?photo=" + x.id}
                        alt={x.crop}
                        loading="lazy"
                      />
                    ) : (
                      <div className="productIcon">
                        {x.category === "Produce" ? (
                          <ShoppingBasket />
                        ) : (
                          <Tractor />
                        )}
                      </div>
                    )}
                    <small>
                      {t(x.category)} · {x.name} · {t(x.role)}
                    </small>
                    <h2>{x.crop}</h2>
                    <span className="row">
                      <MapPin size={15} />
                      {x.area}
                    </span>
                    <strong>
                      {money(x.price / 100)} / {t(x.units)} · {x.quantity}{" "}
                      {t(x.units)}
                    </strong>
                    <p>{x.description}</p>
                    {x.mine ? (
                      x.state === "open" ? (
                        button("Withdraw listing", () => open("withdraw", x))
                      ) : (
                        t(x.state === "sold" ? "Sold" : "Orders")
                      )
                    ) : (
                      <>
                        {links(x)}
                        {button("Order now", () => open("order", x), "primary")}
                      </>
                    )}
                  </article>
                ))}
              </div>
            </>
          )}
          {tab === 3 && (
            <div className="marketCards">
              {!data.orders.length && <p>{t("No orders yet")}</p>}
              {data.orders.map((x: any) => (
                <article className="panel listing" key={x.id}>
                  <small>
                    {t(x.selling ? "My sales" : "My orders")} ·{" "}
                    {new Date(x.created).toLocaleDateString()}
                  </small>
                  <h2>
                    {x.crop} · {money(x.amount / 100)}
                  </h2>
                  <strong>{t(x.stage)}</strong>
                  <p>
                    {x.name} · {x.quantity} {t(x.units)} · {x.area}
                  </p>
                  <div>{x.note}</div>
                  {links(x)}
                  {x.stage === "Requested" &&
                    x.selling &&
                    button(
                      "Accept order",
                      () => action("accept", x.id),
                      "primary",
                    )}
                  {["Requested", "Accepted"].includes(x.stage) &&
                    button("Cancel order", () => action("cancel", x.id))}
                  {x.stage === "Accepted" && !x.selling && (
                    <>
                      {data.payments ? (
                        <>
                          {button(
                            "Pay online",
                            () => run(() => pay(x)),
                            "primary",
                          )}
                          {button("Refresh market", () =>
                            action("verify", x.id),
                          )}
                        </>
                      ) : (
                        data.preview &&
                        button(
                          "Simulate payment",
                          () => action("testPay", x.id),
                          "primary",
                        )
                      )}
                      {button("Pay on collection", () => action("cash", x.id))}
                    </>
                  )}
                  {["Paid", "Payment on collection"].includes(x.stage) &&
                    !!x.selling &&
                    button(
                      "Mark ready",
                      () => action("ready", x.id),
                      "primary",
                    )}
                  {x.stage === "Ready for pickup" &&
                    !x.selling &&
                    button(
                      "Confirm delivery",
                      () => action("complete", x.id),
                      "primary",
                    )}
                </article>
              ))}
            </div>
          )}
          {tab === 4 && <Prices t={t} />}
          {tab === 5 && (
            <div className="stack">
              <div className="panel">
                <h2>{t("Ask the community")}</h2>
                {me
                  ? form(
                      (x) => send({ ...x, op: "post" }),
                      <textarea
                        className="wide"
                        required
                        name="body"
                        minLength={2}
                        maxLength={800}
                        placeholder={t("Ask a question")}
                      />,
                      "Post",
                    )
                  : button("Sign in", () => open("account"))}
              </div>
              {!data.posts.length && <p>{t("No posts yet")}</p>}
              {data.posts
                .filter((x: any) => !x.parent)
                .map((x: any) => (
                  <div className="panel" key={x.id}>
                    <strong>
                      {x.name} · {t(x.role)}
                    </strong>
                    <p>{x.body}</p>
                    {data.posts
                      .filter((r: any) => r.parent === x.id)
                      .reverse()
                      .map((r: any) => (
                        <p key={r.id}>
                          <b>{r.name}</b> · {r.body}{" "}
                          {r.mine &&
                            button("Delete", () => action("removePost", r.id))}
                        </p>
                      ))}
                    {me && button("Reply", () => R(reply === x.id ? "" : x.id))}{" "}
                    {x.mine &&
                      button("Delete", () => action("removePost", x.id))}
                    {reply === x.id &&
                      form(
                        (y) => send({ ...y, op: "post", parent: x.id }),
                        field("Write a reply", "body", "", "text", {
                          maxLength: 800,
                        }),
                        "Post",
                      )}
                  </div>
                ))}
            </div>
          )}
        </>
      )}
      <dialog className="marketDialog" ref={modal} onCancel={() => M("")}>
        <div className="between">
          <h2>
            {t(
              (
                {
                  account: "Marketplace account",
                  sell: "Post a listing",
                  withdraw: "Withdraw listing",
                  order: "Order details",
                } as any
              )[dialog] || "Market",
            )}
          </h2>
          <button
            aria-label={t("Close")}
            className="icon"
            onClick={() => M("")}
          >
            <X />
          </button>
        </div>
        {alert}
        {dialog === "account" && (
          <>
            {data?.preview && (
              <p>{t("Local test only. No real payments or messages.")}</p>
            )}
            {!account && data?.firebase && (
              <div className="stack">
                {button("Sign in with Google", () =>
                  run(async () => {
                    const a = await firebase(data.firebase);
                    await a.signInWithPopup(
                      new (window as any).firebase.auth.GoogleAuthProvider(),
                    );
                    await refresh();
                  }),
                )}
                <input
                  inputMode="tel"
                  placeholder={t("Mobile number")}
                  value={phone}
                  onChange={(e) => F(e.target.value)}
                />
                <div id="recaptcha" />
                {button("Send code", () =>
                  run(async () => {
                    if (!/^[6-9]\d{9}$/.test(phone))
                      throw Error("Enter a ten-digit mobile number.");
                    const a = await firebase(data.firebase);
                    captcha.current?.clear();
                    captcha.current = new (
                      window as any
                    ).firebase.auth.RecaptchaVerifier("recaptcha", {
                      size: "invisible",
                    });
                    H(
                      await a.signInWithPhoneNumber(
                        "+91" + phone,
                        captcha.current,
                      ),
                    );
                  }),
                )}
                {sms && (
                  <>
                    <input
                      placeholder={t("Verification code")}
                      value={code}
                      onChange={(e) => V(e.target.value)}
                    />
                    {button("Verify", () =>
                      run(async () => {
                        await sms.confirm(code);
                        await refresh();
                      }),
                    )}
                  </>
                )}
              </div>
            )}
            {!account && !data?.firebase && <p>{t("Live data unavailable")}</p>}
            {account &&
              form(
                (x) => send({ ...x, op: "join" }),
                <>
                  {select("Choose role", "role", roles, me?.role)}
                  {field("Full name", "name", me?.name || "")}
                  {field(
                    "Mobile number",
                    "phone",
                    data.verified?.slice(-10) || me?.phone || "",
                    "tel",
                    {
                      pattern: "[6-9][0-9]{9}",
                      maxLength: 10,
                      title: t("Enter a ten-digit mobile number."),
                    },
                  )}
                  <small>
                    {t("Your name and phone will be visible to other users.")}
                  </small>
                </>,
                me ? "Save changes" : "Create profile",
              )}
            {auth?.currentUser &&
              button("Sign out", () =>
                run(async () => {
                  await auth.signOut();
                  M("");
                  await refresh();
                }),
              )}
          </>
        )}
        {dialog === "sell" &&
          form(
            (x) =>
              send(
                {
                  ...x,
                  op: "publish",
                  quantity: Number(x.quantity),
                  price: Math.round(Number(x.price) * 100),
                  photo,
                  consent: x.consent === "on",
                },
                2,
              ),
            <>
              {select(
                "Product or service",
                "category",
                categories,
                tab === 1 || me.role === "Service provider"
                  ? "Equipment rental"
                  : "Produce",
              )}
              {field("Listing name", "crop", name)}
              {field("Quantity", "quantity", "1", "number", {
                min: 1,
                max: 1000000,
              })}
              {select("Unit", "units", units)}
              {field("Price per unit", "price", "", "number", {
                min: 0.01,
                step: 0.01,
                placeholder: "₹",
              })}
              {field("Pickup area", "area", area)}
              <label className="wide">
                {t("Details")}
                <textarea name="description" maxLength={480} />
              </label>
              <label className="wide">
                {t("Product photo")}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file)
                      run(async () => {
                        P(await readFile(file, 600));
                        G("");
                      });
                  }}
                />
              </label>
              {photo && (
                <>
                  <img src={photo} alt="" width={120} />
                  {button("Check quality", () =>
                    run(async () => {
                      G(
                        (
                          await api("ai", {
                            task: "chat",
                            question:
                              "Assess visible market quality of this produce. Note visible defects and sorting advice only. Do not certify grade or safety.",
                            context: "",
                            lang,
                            image: photo,
                          })
                        ).answer,
                      );
                    }),
                  )}
                  <p className="wide">{grade}</p>
                </>
              )}
              <label className="wide checkLine">
                <input required name="consent" type="checkbox" />
                {t("Your name and phone will be visible to other users.")}
              </label>
            </>,
            "Publish listing",
          )}
        {dialog === "order" &&
          selected &&
          form(
            (x) => send({ op: "order", id: selected.id, ...x }, 3),
            <>
              <p className="wide">
                {selected.crop} · {selected.quantity} {t(selected.units)} ·{" "}
                {selected.area}
              </p>
              <h2 className="wide">
                {t("Order total")}{" "}
                {money((selected.quantity * selected.price) / 100)}
              </h2>
              <label className="wide">
                {t("Pickup or delivery instructions")}
                <textarea maxLength={220} name="note" />
              </label>
              <small className="wide">
                {t(
                  "Order the full quantity shown. Your phone will be shared with the seller.",
                )}
              </small>
            </>,
            "Request order",
          )}
        {dialog === "withdraw" && selected && (
          <>
            <p>{selected.crop}</p>
            {button(
              "Confirm",
              () => action("withdraw", selected.id),
              "primary",
            )}
          </>
        )}
      </dialog>
    </section>
  );
}
function Prices({ t }: { t: (s: string) => string }) {
  const [kg, K] = useState(100),
    [cost, C] = useState(0),
    [crop, Q] = useState(""),
    [rows, R] = useState<any[]>([{ area: "", price: 0, travel: 0 }]),
    [msg, M] = useState("");
  const result = rows
    .filter((x) => x.area && x.price > 0)
    .map((x) => ({ ...x, net: kg * x.price - x.travel }))
    .sort((a, b) => b.net - a.net);
  return (
    <div className="panel prices">
      <h2>{t("Selling advisor")}</h2>
      <p>{t("Enter current prices to compare returns.")}</p>
      <div className="formGrid">
        <label>
          {t("Total quantity")} (kg)
          <input
            type="number"
            value={kg || ""}
            min="1"
            onChange={(e) => K(Math.max(0, +e.target.value))}
          />
        </label>
        <label>
          {t("Total cost")} (₹)
          <input
            type="number"
            min="0"
            value={cost || ""}
            onChange={(e) => C(Math.max(0, +e.target.value))}
          />
        </label>
      </div>
      <form
        className="row"
        onSubmit={async (e) => {
          e.preventDefault();
          M("Working…");
          try {
            const r = await request(
              undefined,
              "?commodity=" + encodeURIComponent(crop),
            );
            if (!r.prices?.length) throw Error();
            R(r.prices.map((v: any) => ({ ...v, travel: 0 })));
            M("");
          } catch {
            M("No verified prices available. Enter quotes below.");
          }
        }}
      >
        <input
          required
          placeholder={t("Crop")}
          value={crop}
          onChange={(e) => Q(e.target.value)}
        />
        <button className="light">{t("Get live prices")}</button>
      </form>
      {msg && <p>{t(msg)}</p>}
      {rows.map((v, i) => (
        <div className="quote" key={i}>
          {["area", "price", "travel"].map((k, j) => (
            <label key={k}>
              {t(["Market name", "Price per kg", "Transport cost"][j])}
              <input
                type={j ? "number" : "text"}
                step="any"
                min="0"
                value={v[k] || ""}
                onChange={(e) =>
                  R(
                    rows.map((x, n) =>
                      i === n
                        ? {
                            ...x,
                            [k]: j
                              ? Math.max(0, +e.target.value)
                              : e.target.value,
                            date: "",
                          }
                        : x,
                    ),
                  )
                }
              />
            </label>
          ))}
          <button
            aria-label={t("Remove")}
            onClick={() => R(rows.filter((x, n) => i !== n))}
          >
            <X />
          </button>
          {v.date && <small>{v.date} · data.gov.in</small>}
        </div>
      ))}
      <button
        className="light"
        onClick={() => R([...rows, { area: "", price: 0, travel: 0 }])}
      >
        <Plus size={17} />
        {t("Add market")}
      </button>
      {result.length > 0 && (
        <section className="profit">
          <small>{t("Best estimated return")}</small>
          <h2>
            {result[0].area} · {money(result[0].net - cost)}{" "}
            {t("Estimated profit")}
          </h2>
          {result.map((x, i) => (
            <p key={i}>
              {x.area} · {t("Revenue")} {money(x.price * kg)} ·{" "}
              {t("Net revenue")} {money(x.net)}
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
