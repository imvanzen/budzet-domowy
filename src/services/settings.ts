import db from "@/db";
import { settings } from "@/db/schema";
import type { Settings, Currency } from "@/db/schema";

export async function getSettings(userId: string): Promise<Settings> {
  const existing = await db.query.settings.findFirst({
    where: (s, { eq }) => eq(s.userId, userId),
  });
  return existing ?? { userId, currency: "PLN" };
}

export async function updateSettings(userId: string, currency: Currency): Promise<void> {
  await db
    .insert(settings)
    .values({ userId, currency })
    .onConflictDoUpdate({ target: settings.userId, set: { currency } });
}
