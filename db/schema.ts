import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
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
