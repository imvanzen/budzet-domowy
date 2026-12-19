import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import db from "@/db";
import { users, type User } from "@/db/schema";

const BCRYPT_COST = 10;

export async function createUser(email: string, password: string): Promise<User> {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const [user] = await db
    .insert(users)
    .values({ email: email.trim().toLowerCase(), passwordHash })
    .returning();
  return user;
}

// Zwraca użytkownika, gdy adres i hasło są poprawne, w przeciwnym razie null
export async function verifyUser(email: string, password: string): Promise<User | null> {
  const user = await db.query.users.findFirst({
    where: eq(users.email, email.trim().toLowerCase()),
  });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return null;
  return user;
}
