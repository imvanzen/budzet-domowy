// Wykonuje migracje bazy danych z katalogu drizzle/ (uruchamiane przy starcie kontenera)
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

const db = drizzle(process.env.DATABASE_URL);
await migrate(db, { migrationsFolder: "./drizzle" });
await db.$client.end();
console.log("Migracje bazy danych wykonane");
