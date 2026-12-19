import db from "@/db";
import { categories } from "@/db/schema";
import { and, asc, eq } from "drizzle-orm";
import type { Category } from "@/db/schema";

export async function getCategories(userId: string): Promise<Category[]> {
  return db.query.categories.findMany({
    where: eq(categories.userId, userId),
    orderBy: [asc(categories.name)],
  });
}

export async function createCategory(userId: string, name: string): Promise<Category> {
  const [category] = await db.insert(categories).values({ userId, name: name.trim() }).returning();
  return category;
}

export async function updateCategory(userId: string, id: string, name: string): Promise<void> {
  await db
    .update(categories)
    .set({ name: name.trim(), updatedAt: new Date() })
    .where(and(eq(categories.id, id), eq(categories.userId, userId)));
}

export async function deleteCategory(userId: string, id: string): Promise<void> {
  await db.delete(categories).where(and(eq(categories.id, id), eq(categories.userId, userId)));
}

// Sprawdza, czy wszystkie wskazane kategorie należą do użytkownika
export async function ownsCategories(userId: string, ids: string[]): Promise<boolean> {
  if (ids.length === 0) return true;
  const rows = await db.query.categories.findMany({
    where: (c, { and, eq, inArray }) => and(eq(c.userId, userId), inArray(c.id, ids)),
    columns: { id: true },
  });
  return rows.length === new Set(ids).size;
}
