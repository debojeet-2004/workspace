import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";

config({
  path: ".env",
  debug: true,
});

export const db = drizzle(process.env.DATABASE_DIRECT_URL!, {
  logger: true,
});
