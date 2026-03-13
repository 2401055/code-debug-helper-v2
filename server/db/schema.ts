import { mysqlTable, serial, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const debugLogs = mysqlTable("debug_logs", {
  id: serial("id").primaryKey(),
  code: text("code").notNull(),
  error: text("error"),
  language: varchar("language", { length: 50 }).default("javascript"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatHistory = mysqlTable("chat_history", {
  id: serial("id").primaryKey(),
  role: varchar("role", { length: 20 }).notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});
