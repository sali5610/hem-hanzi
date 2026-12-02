import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const saves = sqliteTable("player_saves", {
  owner: text("owner").primaryKey(),
  revision: integer("revision").notNull(),
  payload: text("payload").notNull(),
  mutation: text("mutation").notNull(),
});
