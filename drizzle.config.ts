import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";
config({ path: ".env" });

export default defineConfig({
  schema: "./src/database/schema/index.ts",
  out: "./src/database/migrations",
  dialect: "postgresql",
  // driver: "pglite",
  dbCredentials: {
    url: process.env.DATABASE_DIRECT_URL!,
  },
  introspect: {
    casing: "camel",
  },
  migrations: {
    table: "database-migrations", // `__drizzle_migrations` by default
    // schema: 'my_schema', // `drizzle` by default
  },
  // schemaFilter: "public",
  verbose: true,
});
