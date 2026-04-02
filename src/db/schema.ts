import { relations } from "drizzle-orm";
import { type AnySQLiteColumn, int, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: int().primaryKey({ autoIncrement: true }),
  email: text().notNull().unique(),
  nickname: text().notNull().unique(),
  website: text(),
  is_admin: int({ mode: "boolean" })
    .notNull()
    .$default(() => false),
  password: text(),
});

export const usersRelations = relations(users, ({ many }) => ({
  comments: many(comments),
}));

export const posts = sqliteTable("posts", {
  id: int().primaryKey({ autoIncrement: true }),
  path: text().notNull(),
  likes: int()
    .notNull()
    .$default(() => 0),
  contents: text().notNull(),
  contents_hash: text().notNull(),
  summary: text(),
  summary_version: text(),
});

export const postsRelations = relations(posts, ({ many }) => ({
  comments: many(comments),
}));

export const comments = sqliteTable("comments", {
  id: int().primaryKey({ autoIncrement: true }),
  parent: int().references((): AnySQLiteColumn => comments.id),
  user_id: int().notNull(),
  post_id: int().notNull(),
  content: text().notNull(),
  created_at: int().notNull(),
});

export const commentsRelations = relations(comments, ({ one }) => ({
  post: one(posts, {
    fields: [comments.post_id],
    references: [posts.id],
  }),
  user: one(users, {
    fields: [comments.user_id],
    references: [users.id],
  }),
}));
