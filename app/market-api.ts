import { env } from "cloudflare:workers";
import { z } from "zod";
const cfg = env as any;
const json = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
const fail = (error = "Please check the form.", status = 400) =>
  json({ error }, status);
const ok = () => json({ ok: true });
const title = z.string().trim().min(2).max(85),
  id = z.string().uuid();
const member = z.object({
  role: z.enum(["Farmer", "Buyer", "Wholesaler", "Service provider"]),
  name: title,
  phone: z.string().regex(/^[6-9]\d{9}$/),
});
const item = z.object({
  crop: title,
  category: z.enum([
    "Produce",
    "Equipment rental",
    "Transport",
    "Farm labour",
    "Farm supplies",
    "Expert consultation",
  ]),
  units: z.enum([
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
  ]),
  area: title,
  description: z.string().trim().max(480),
  price: z.number().int().positive().max(100000000),
  quantity: z.number().int().positive().max(1000000),
  photo: z.string().max(700000),
});
export function localPreview(req: Request) {
  return (
    cfg.PREVIEW_ONLY === "yes" &&
    ["localhost", "127.0.0.1"].includes(new URL(req.url).hostname)
  );
}
async function razor(path: string, body?: any) {
  const res = await fetch("https://api.razorpay.com/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization:
        "Basic " + btoa(cfg.RAZORPAY_KEY_ID + ":" + cfg.RAZORPAY_KEY_SECRET),
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw Error("Payment");
  return (await res.json()) as any;
}
export async function market(req: Request, device: string) {
  const db = env.DB!,
    url = new URL(req.url),
    params = url.searchParams,
    preview = localPreview(req);
  const firebase =
    cfg.FIREBASE_API_KEY &&
    cfg.FIREBASE_AUTH_DOMAIN &&
    cfg.FIREBASE_PROJECT_ID &&
    cfg.FIREBASE_APP_ID
      ? {
          apiKey: cfg.FIREBASE_API_KEY,
          projectId: cfg.FIREBASE_PROJECT_ID,
          authDomain: cfg.FIREBASE_AUTH_DOMAIN,
          appId: cfg.FIREBASE_APP_ID,
        }
      : null;
  const payments = !!(cfg.RAZORPAY_KEY_ID && cfg.RAZORPAY_KEY_SECRET);
  const sql = (s: string, ...a: any[]) => db.prepare(s).bind(...a);
  if (req.method === "GET" && params.has("photo")) {
    const key = params.get("photo");
    if (
      !id.safeParse(key).success ||
      !(await sql(
        "select id from produce where id=? and state='open' and photo=1",
        key,
      ).first())
    )
      return fail("No results", 404);
    const obj = await env.BUCKET?.get(key!);
    return obj
      ? new Response(obj.body, {
          headers: {
            "content-type": "image/jpeg",
            "x-content-type-options": "nosniff",
            "cache-control": "private,max-age=60",
          },
        })
      : fail("No results", 404);
  }
  let owner = preview ? device : "",
    verified = "";
  const proof = req.headers.get("X-Firebase");
  if (firebase && proof) {
    const res = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
        encodeURIComponent(firebase.apiKey),
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idToken: proof }),
      },
    );
    const user: any = ((await res.json()) as any).users?.[0];
    if (!user?.localId || (!user.phoneNumber && !user.emailVerified))
      return fail("Please sign in first.", 401);
    owner = "account:" + user.localId;
    verified = user.phoneNumber || "";
  }
  const me: any = owner
    ? await sql("select name,role,phone from members where id=?", owner).first()
    : null;
  if (req.method === "GET") {
    if (params.has("commodity")) {
      if (!cfg.DATA_GOV_KEY) return fail("Live data unavailable", 503);
      const q = new URLSearchParams({
        "api-key": cfg.DATA_GOV_KEY,
        format: "json",
        limit: "50",
        "filters[commodity]": (params.get("commodity") || "").slice(0, 60),
      });
      const res = await fetch(
        "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?" +
          q,
      );
      const data: any = await res.json();
      return json({
        prices: (data.records || [])
          .filter((r: any) => Number(r.modal_price) > 0)
          .map((r: any) => ({
            area: r.market + ", " + r.state,
            date: r.arrival_date,
            crop: r.commodity,
            price: Number(r.modal_price) / 100,
          })),
      });
    }
    const [items, orders, posts] = await db.batch([
      sql(
        "select p.id,p.crop,p.category,p.units,p.quantity,p.price,p.area,p.description,p.photo,p.state,p.created,m.name,m.role,case when ?=1 then m.phone end as phone,p.owner=? as mine from produce p join members m on m.id=p.owner where p.state='open' or (p.owner=? and p.state<>'removed') order by p.created desc limit 200",
        me ? 1 : 0,
        owner,
        owner,
      ),
      sql(
        "select t.id,t.created,t.note,t.stage,t.amount,t.seller=? as selling,p.crop,p.units,p.quantity,p.area,case when t.seller=? then b.name else s.name end as name,case when t.seller=? then t.contact else s.phone end as phone from trades t join produce p on p.id=t.listing join members b on t.buyer=b.id join members s on t.seller=s.id where t.seller=? or t.buyer=? order by t.created desc limit 100",
        owner,
        owner,
        owner,
        owner,
        owner,
      ),
      sql(
        "select f.id,f.body,f.parent,f.created,m.name,m.role,f.author=? as mine from forum f join members m on m.id=f.author order by f.created desc limit 150",
        owner,
      ),
    ]);
    return json({
      preview,
      firebase,
      payments,
      verified,
      me,
      items: items.results,
      orders: orders.results,
      posts: posts.results,
    });
  }
  if (!owner) return fail("Please sign in first.", 401);
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    Number(req.headers.get("content-length")) > 800000
  )
    return fail();
  const raw = await req.text();
  if (raw.length > 800000) return fail();
  try {
    const data = JSON.parse(raw),
      op = data.op,
      now = Date.now();
    const limits = await sql(
      "insert into ai_usage(owner,minute,hits) values(?,?,1) on conflict(owner) do update set hits=case when minute=excluded.minute then hits+1 else 1 end,minute=excluded.minute returning hits",
      "trade:" + owner,
      Math.floor(now / 60000),
    ).first<{ hits: number }>();
    if (!limits || limits.hits > 35)
      return fail("Please wait a minute before asking again.", 429);
    if (op === "join") {
      const m = member.parse(data);
      if (verified && verified !== "+91" + m.phone) return fail();
      await sql(
        "insert into members(id,role,name,phone) values(?,?,?,?) on conflict(id) do update set name=excluded.name,role=excluded.role,phone=excluded.phone",
        owner,
        m.role,
        m.name,
        m.phone,
      ).run();
      return ok();
    }
    if (!me) return fail("Please sign in first.", 401);
    if (op === "post") {
      const body = z.string().trim().min(2).max(800).parse(data.body),
        parent = data.parent ? id.parse(data.parent) : "";
      if (
        parent &&
        !(await sql(
          "select id from forum where id=? and parent=''",
          parent,
        ).first())
      )
        return fail();
      await sql(
        "insert into forum values(?,?,?,?,?)",
        crypto.randomUUID(),
        owner,
        body,
        parent,
        now,
      ).run();
      return ok();
    }
    if (op === "publish") {
      const p = item.parse(data);
      if (
        !data.consent ||
        me.role === "Buyer" ||
        p.price * p.quantity > 1000000000
      )
        return fail();
      const key = crypto.randomUUID();
      if (p.photo) {
        if (!p.photo.startsWith("data:image/jpeg;base64,/9j/") || !env.BUCKET)
          return fail();
        const bytes = Uint8Array.from(atob(p.photo.split(",")[1]), (c) =>
          c.charCodeAt(0),
        );
        await env.BUCKET.put(key, bytes);
      }
      await sql(
        "insert into produce(id,owner,crop,category,units,quantity,price,area,description,photo,created,state) values(?,?,?,?,?,?,?,?,?,?,?,'open')",
        key,
        owner,
        p.crop,
        p.category,
        p.units,
        p.quantity,
        p.price,
        p.area,
        p.description,
        p.photo ? 1 : 0,
        now,
      ).run();
      return json({ id: key });
    }
    const key = id.parse(data.id);
    if (op === "removePost") {
      await sql("delete from forum where id=? and author=?", key, owner).run();
      return ok();
    }
    if (op === "withdraw") {
      const r = await sql(
        "update produce set state='removed' where owner=? and id=? and state='open'",
        owner,
        key,
      ).run();
      if (!r.meta.changes) return fail();
      await env.BUCKET?.delete(key);
      return ok();
    }
    if (op === "order") {
      const note = z.string().trim().max(220).parse(data.note),
        order = crypto.randomUUID();
      const result = await db.batch([
        sql(
          "update produce set state='held',chosen=? where id=? and state='open' and owner<>?",
          order,
          key,
          owner,
        ),
        sql(
          "insert into trades(id,listing,seller,buyer,contact,note,amount,stage,created) select ?,id,owner,?,?,?,price*quantity,'Requested',? from produce where id=? and chosen=?",
          order,
          owner,
          me.phone,
          note,
          now,
          key,
          order,
        ),
      ]);
      return result[1].meta.changes
        ? json({ id: order })
        : fail("This item is no longer available.", 409);
    }
    const t: any = await sql(
      "select * from trades where id=? and (seller=? or buyer=?)",
      key,
      owner,
      owner,
    ).first();
    if (!t) return fail();
    const buyer = owner === t.buyer;
    if (op === "checkout" && buyer && t.stage === "Accepted" && payments) {
      const g = t.gateway
        ? await razor("orders/" + t.gateway)
        : await razor("orders", {
            amount: t.amount,
            currency: "INR",
            receipt: t.id,
          });
      if (
        !t.gateway &&
        !(
          await sql(
            "update trades set gateway=? where id=? and stage='Accepted' and gateway is null",
            g.id,
            key,
          ).run()
        ).meta.changes
      )
        return fail();
      return json({ key: cfg.RAZORPAY_KEY_ID, order: g.id, amount: t.amount });
    }
    let next = "",
      receipt = "";
    if (
      op === "verify" &&
      buyer &&
      t.stage === "Accepted" &&
      t.gateway &&
      payments
    ) {
      const payment = await razor("orders/" + t.gateway + "/payments");
      const paid = payment.items.find(
        (v: any) =>
          v.order_id === t.gateway &&
          v.amount === t.amount &&
          v.currency === "INR" &&
          v.status === "captured",
      );
      if (!paid) return fail();
      receipt = paid.id;
      next = "Paid";
    }
    if (
      op === "testPay" &&
      buyer &&
      preview &&
      !payments &&
      t.stage === "Accepted"
    ) {
      receipt = "local-test";
      next = "Paid";
    }
    if (op === "accept" && !buyer && t.stage === "Requested") next = "Accepted";
    if (
      op === "cancel" &&
      ["Requested", "Accepted"].includes(t.stage) &&
      !t.gateway
    )
      next = "Cancelled";
    if (op === "cash" && buyer && t.stage === "Accepted" && !t.gateway)
      next = "Payment on collection";
    if (
      op === "ready" &&
      !buyer &&
      ["Paid", "Payment on collection"].includes(t.stage)
    )
      next = "Ready for pickup";
    if (op === "complete" && buyer && t.stage === "Ready for pickup")
      next = "Completed";
    if (!next) return fail();
    const changes = [
      sql(
        "update trades set stage=?,receipt=coalesce(?,receipt) where id=? and stage=? and gateway is ?",
        next,
        receipt || null,
        key,
        t.stage,
        t.gateway,
      ),
    ];
    if (next === "Completed" || next === "Cancelled")
      changes.push(
        sql(
          "update produce set state=?,chosen=null where chosen=? and exists(select 1 from trades where id=? and stage=?)",
          next === "Completed" ? "sold" : "open",
          key,
          key,
          next,
        ),
      );
    return (await db.batch(changes))[0].meta.changes ? ok() : fail();
  } catch (e) {
    return fail(
      e instanceof z.ZodError ? "Please check the form." : "Please try again.",
    );
  }
}
