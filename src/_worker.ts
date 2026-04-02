import { handle } from "@astrojs/cloudflare/handler";
import type { SSRManifest } from "astro";
import { App } from "astro/app";
import { drizzle } from "drizzle-orm/d1";
import "reflect-metadata";
import { Container } from "typedi";
import * as schema from "./db/schema";
import { DBToken, EnvToken } from "./utils/di";

let isDepInjected = false;

export function createExports(manifest: SSRManifest) {
  const app = new App(manifest);
  return {
    default: {
      async fetch(request, env, ctx) {
        if (process.env.NODE_ENV === "production" && !isDepInjected) {
          console.log(`[INFO] Using D1 database: ${env.DB}`);
          Container.set(DBToken, drizzle(env.DB, { schema }));
          Container.set(EnvToken, env);
          isDepInjected = !isDepInjected;
        }
        // https://github.com/withastro/astro/issues/14546#issuecomment-3423399596
        // good news will come with astro v6
        // @ts-expect-error should be cloudflare workers type bug.
        return handle(manifest, app, request, env, ctx);
      },
    } satisfies ExportedHandler<RuntimeEnv>,
  };
}
