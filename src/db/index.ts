import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

// Mała pula połączeń: najwyżej kilku użytkowników, a każde połączenie to osobny proces Postgresa
const db = drizzle({
  connection: {
    connectionString: process.env.DATABASE_URL!,
    max: Number(process.env.DB_POOL_MAX ?? 5),
    idleTimeoutMillis: 30_000,
  },
  schema,
});

export type Database = typeof db;
export default db;
