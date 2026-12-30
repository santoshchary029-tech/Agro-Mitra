import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
export const books = sqliteTable("farm_books", {
  owner: text("owner").primaryKey(),
  version: integer("version").notNull(),
  book: text("book").notNull(),
});
export const usage = sqliteTable("ai_usage", {
  owner: text("owner").primaryKey(),
  minute: integer("minute").notNull(),
  hits: integer("hits").notNull(),
});
export const produce = sqliteTable(
  "produce",
  {
    id: text("id").primaryKey(),
    owner: text("owner").notNull(),
    crop: text("crop").notNull(),
    category: text("category").notNull(),
    units: text("units").notNull(),
    quantity: integer("quantity").notNull(),
    price: integer("price").notNull(),
    area: text("area").notNull(),
    description: text("description").notNull(),
    photo: integer("photo").notNull(),
    created: integer("created").notNull(),
    state: text("state").notNull(),
    chosen: text("chosen"),
  },
  (t) => [
    index("by_market_date").on(t.state, t.created),
    index("seller_market").on(t.owner, t.created),
  ],
);
export const offers = sqliteTable(
  "offers",
  {
    id: text("id").primaryKey(),
    produce: text("produce")
      .notNull()
      .references(() => produce.id, { onDelete: "cascade" }),
    buyer: text("buyer").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    price: integer("price").notNull(),
    created: integer("created").notNull(),
    declined: integer("declined").notNull(),
  },
  (t) => [
    uniqueIndex("one_offer").on(t.produce, t.buyer),
    index("buyer_market").on(t.buyer, t.created),
  ],
);


export const members=sqliteTable("members",{id:text("id").primaryKey(),role:text("role").notNull(),name:text("name").notNull(),phone:text("phone").notNull()})
export const trades=sqliteTable("trades",{id:text("id").primaryKey(),listing:text("listing").notNull(),seller:text("seller").notNull(),buyer:text("buyer").notNull(),contact:text("contact").notNull(),note:text("note").notNull(),amount:integer("amount").notNull(),stage:text("stage").notNull(),gateway:text("gateway"),receipt:text("receipt"),created:integer("created").notNull()},t=>[index("by_buyer").on(t.buyer,t.created),index("by_seller").on(t.seller,t.created)])
export const forum=sqliteTable("forum",{id:text("id").primaryKey(),author:text("author").notNull(),body:text("body").notNull(),parent:text("parent").notNull(),created:integer("created").notNull()})

