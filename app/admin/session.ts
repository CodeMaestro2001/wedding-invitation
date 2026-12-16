import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "wedding-admin";
const sessionSeconds = 8 * 60 * 60;

function matches(left: string, right: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(left), digest(right));
}

function signature(password: string, expires: string) {
  return createHmac("sha256", password).update(`wedding-admin:${expires}`).digest("base64url");
}

export async function hasAdminSession() {
  const password = process.env.ADMIN_PASSWORD;
  const session = (await cookies()).get(cookieName)?.value;
  if (!password || !session) return false;

  const [expires, signed, extra] = session.split(".");
  return !extra && /^\d+$/.test(expires) && Number(expires) > Date.now()
    && !!signed && matches(signed, signature(password, expires));
}

export async function startAdminSession(input: string) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !matches(input, password)) return false;

  const expires = String(Date.now() + sessionSeconds * 1000);
  (await cookies()).set(cookieName, `${expires}.${signature(password, expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: sessionSeconds,
  });
  return true;
}

export async function endAdminSession() {
  (await cookies()).set(cookieName, "", { path: "/admin", maxAge: 0 });
}
