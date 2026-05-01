import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations and other Prisma CLI commands use the *direct* (non-pooled) URL.
// Neon's pooler (PgBouncer) drops pg_advisory_lock, which migrations need.
// Falls back to DATABASE_URL when DIRECT_URL is unset (e.g. local Postgres).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
