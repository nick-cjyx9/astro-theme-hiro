import { defineMiddleware } from "astro:middleware";
import { drizzle as local_drizzle } from "drizzle-orm/better-sqlite3";
import "reflect-metadata";
import { Container } from "typedi";
import * as schema from "./db/schema";
import { DBToken, EnvToken } from "./utils/di";

let isDepInjected = false;

export const onRequest = defineMiddleware((context, next) => {
  if (process.env.NODE_ENV !== "production" && !isDepInjected && context.isPrerendered === false) {
    console.log(`[INFO] Using local SQLite database: ${import.meta.env.DB_FILE_NAME}`);
    Container.set(DBToken, local_drizzle({ connection: import.meta.env.DB_FILE_NAME, schema }));
    Container.set(EnvToken, context.locals.runtime.env);
    isDepInjected = !isDepInjected;
  }
  return next();
});
