import { createHmac } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { canQueryDatabase, db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";

const SESSION_COOKIE = "atelier_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

export type SessionUser = {
  userId: string;
  name: string;
  email: string;
  role: string;
};

type SessionPayload = SessionUser & {
  exp: number;
};

function base64url(input: string) {
  return Buffer.from(input).toString("base64url");
}

function decodeBase64url(input: string) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function getSessionSecret() {
  return process.env.AUTH_SECRET || "atelier-dev-secret-change-me";
}

function sign(value: string) {
  return createHmac("sha256", getSessionSecret()).update(value).digest("base64url");
}

function encodeSession(payload: SessionPayload) {
  const body = base64url(JSON.stringify(payload));
  const signature = sign(body);
  return `${body}.${signature}`;
}

function decodeSession(token: string): SessionPayload | null {
  const [body, signature] = token.split(".");

  if (!body || !signature) {
    return null;
  }

  if (sign(body) !== signature) {
    return null;
  }

  try {
    const payload = JSON.parse(decodeBase64url(body)) as SessionPayload;
    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getOptionalSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = decodeSession(token);
  if (!payload) return null;
  return {
    userId: payload.userId,
    name: payload.name,
    email: payload.email,
    role: payload.role,
  } satisfies SessionUser;
}

export async function requireSession() {
  const session = await getOptionalSession();
  if (!session) {
    redirect("/connexion");
  }
  return session;
}

export async function requireWorkshopSession() {
  const session = await requireSession();
  if (!["OWNER", "WORKSHOP_MANAGER"].includes(session.role)) {
    redirect("/connexion");
  }
  return session;
}

export async function createSession(user: SessionUser) {
  const store = await cookies();
  const payload: SessionPayload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };

  store.set(SESSION_COOKIE, encodeSession(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function authenticateUser(email: string, password: string): Promise<SessionUser | null> {
  if (await canQueryDatabase()) {
    const user = await db.user.findUnique({ where: { email } });
    if (!user) return null;
    if (!verifyPassword(password, user.passwordHash)) return null;
    return { userId: user.id, name: user.name, email: user.email, role: user.role };
  }

  const fallbackEmail = process.env.DEFAULT_LOGIN_EMAIL || "owner@atelier.local";
  const fallbackPassword = process.env.DEFAULT_LOGIN_PASSWORD || "atelier123";

  if (email === fallbackEmail && password === fallbackPassword) {
    return {
      userId: "local-owner",
      name: "Jean Dupont",
      email: fallbackEmail,
      role: "OWNER",
    };
  }

  return null;
}
