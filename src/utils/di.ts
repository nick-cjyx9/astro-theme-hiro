import type { DrizzleD1Database } from "drizzle-orm/d1";
import { Container } from "typedi";
import type * as schema from "../db/schema";

export const EnvToken = "env";
export const DBToken = "db";
export const getEnv = () => Container.get<RuntimeEnv>(EnvToken);
export const getDB = () => Container.get<DrizzleD1Database<typeof schema>>(DBToken);
// Remote Type First
