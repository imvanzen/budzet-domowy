// Baza PostgreSQL działająca w pamięci (PGlite) ze schematem z migracji Drizzle
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { sql } from "drizzle-orm";
import path from "path";
import * as schema from "@/db/schema";

export const testDb = drizzle(new PGlite(), { schema });

let migrated: Promise<void> | null = null;

export async function resetTestDb() {
  migrated ??= migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../../drizzle") });
  await migrated;
  await testDb.execute(sql`TRUNCATE users CASCADE`);
}

export async function createTestUser(email = "jan@example.pl") {
  const [user] = await testDb
    .insert(schema.users)
    .values({ email, passwordHash: "x" })
    .returning();
  return user;
}
