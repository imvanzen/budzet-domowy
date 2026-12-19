import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";

const COOKIE = "session";
const TTL_SECONDS = 60 * 60 * 8; // 8 godzin

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value) throw new Error("Brak zmiennej środowiskowej SESSION_SECRET");
  return new TextEncoder().encode(value);
}

// Tworzy podpisany token sesji i zapisuje go w ciasteczku HttpOnly
export async function startSession(userId: string): Promise<void> {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${TTL_SECONDS}s`)
    .sign(secret());

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    maxAge: TTL_SECONDS,
    path: "/",
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

// Zwraca identyfikator zalogowanego użytkownika albo null, gdy token jest nieważny
export async function getUserId(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

// Wymaga zalogowania; w przeciwnym razie przekierowuje na stronę logowania
export async function requireUserId(): Promise<string> {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  return userId;
}
