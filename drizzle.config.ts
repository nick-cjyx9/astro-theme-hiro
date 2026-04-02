import "dotenv/config";
import { type Config, defineConfig } from "drizzle-kit";

const Env = process.env;
const REMOTE: boolean = Env.NODE_ENV === "production";

const config = () => {
  if (REMOTE) {
    console.log("Using d1 configuration");
    return {
      out: "./drizzle",
      schema: "./src/db/schema.ts",
      dialect: "sqlite",
      dbCredentials: {
        accountId: Env.APP_CF_ACCOUNT_ID,
        databaseId: Env.APP_CF_D1_DATABASE_ID,
        token: Env.APP_CF_API_TOKEN,
      },
      driver: "d1-http",
      verbose: true,
      strict: true,
    } as Config;
  } else {
    console.log("Using local configuration");
    return {
      out: "./drizzle",
      schema: "./src/db/schema.ts",
      dialect: "sqlite",
      dbCredentials: {
        url: Env.DB_FILE_NAME!,
      },
    } as Config;
  }
};

export default defineConfig(config());
