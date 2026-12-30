import crypto from "crypto";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";

export const AUTH_COOKIE_NAME = "auth_token";
export const OAUTH_NONCE_COOKIE_NAME = "oauth_state_nonce";
export const OAUTH_CALLBACK_PATH = "/api/auth/google/callback";

const MAX_OAUTH_STATES = 500;
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

export interface AuthTokenPayload {
  id: number;
  memberId: number | null;
  role: string;
  username: string;
}

interface PendingOAuthState {
  nonceHash: string;
  codeVerifier: string;
  expiresAt: number;
}

const globalForAuth = globalThis as unknown as {
  __idccaJwtSecret?: string;
  __idccaOauthStates?: Map<string, PendingOAuthState>;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function toPublicUser(user: {
  id: number;
  memberId: number | null;
  username: string;
  email: string;
  role: string | null;
  firstName: string | null;
  lastName: string | null;
  photoUrl: string | null;
}) {
  return {
    id: user.id,
    memberId: user.memberId,
    username: user.username,
    email: user.email,
    role: user.role || "user",
    firstName: user.firstName,
    lastName: user.lastName,
    photoUrl: user.photoUrl,
  };
}

export function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) {
    return configured;
  }

  const dbUrl = process.env.DATABASE_URL?.trim();
  if (dbUrl) {
    return crypto
      .createHash("sha256")
      .update(`idcca-jwt-v1:${dbUrl}`, "utf8")
      .digest("hex");
  }

  if (!globalForAuth.__idccaJwtSecret) {
    globalForAuth.__idccaJwtSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalForAuth.__idccaJwtSecret;
}

export function getAppOrigin(): string {
  const raw = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || "";
  const cleaned = raw.trim().replace(/\/+$/, "");
  if (cleaned) {
    try {
      return new URL(cleaned).origin;
    } catch {
      return cleaned;
    }
  }
  return "http://localhost:3000";
}

export function getRequestOrigin(req?: NextRequest): string {
  if (!req) return getAppOrigin();
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.headers.get("host")?.split(",")[0]?.trim();
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  const proto = forwardedProto || (req.nextUrl.protocol === "https:" ? "https" : "http");
  if (host) {
    return `${proto}://${host}`;
  }
  return req.nextUrl.origin || getAppOrigin();
}

export function isSecureRequest(req?: NextRequest): boolean {
  if (!req) {
    return getAppOrigin().startsWith("https://");
  }
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwardedProto) {
    return forwardedProto === "https";
  }
  return req.nextUrl.protocol === "https:";
}

export function getOAuthRedirectUri(req?: NextRequest): string {
  return `${req ? getRequestOrigin(req) : getAppOrigin()}${OAUTH_CALLBACK_PATH}`;
}

export function getAuthCookieOptions(maxAgeSeconds: number, req?: NextRequest) {
  const secure = isSecureRequest(req);
  if (secure) {
    return {
      httpOnly: true,
      secure: true,
      sameSite: "none" as const,
      partitioned: true,
      maxAge: maxAgeSeconds,
      path: "/",
    };
  }
  return {
    httpOnly: true,
    secure: false,
    sameSite: "lax" as const,
    maxAge: maxAgeSeconds,
    path: "/",
  };
}

export function signAuthToken(payload: AuthTokenPayload, maxAgeSeconds: number): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: maxAgeSeconds });
}

export function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as Partial<AuthTokenPayload>;
    const numericId = Number(decoded.id);
    if (!Number.isFinite(numericId) || numericId <= 0) {
      return null;
    }
    return {
      id: numericId,
      memberId: decoded.memberId ?? null,
      role: String(decoded.role || "user"),
      username: String(decoded.username || ""),
    };
  } catch {
    return null;
  }
}

export function verifyMutationOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const secFetchSite = req.headers.get("sec-fetch-site");

  if (!origin) {
    return secFetchSite !== "cross-site";
  }

  try {
    const originUrl = new URL(origin).origin;
    const requestOrigin = getRequestOrigin(req);
    const appOrigin = getAppOrigin();
    return originUrl === requestOrigin || originUrl === appOrigin;
  } catch {
    return false;
  }
}

function getOAuthStateStore(): Map<string, PendingOAuthState> {
  if (!globalForAuth.__idccaOauthStates) {
    globalForAuth.__idccaOauthStates = new Map<string, PendingOAuthState>();
  }
  return globalForAuth.__idccaOauthStates;
}

export function sha256Base64Url(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("base64url");
}

function sha256Buffer(input: string): Buffer {
  return crypto.createHash("sha256").update(input, "utf8").digest();
}

export function createOAuthChallenge(): {
  state: string;
  nonce: string;
  codeChallenge: string;
} {
  const store = getOAuthStateStore();
  const now = Date.now();

  for (const [key, entry] of store.entries()) {
    if (entry.expiresAt <= now) {
      store.delete(key);
    }
  }

  if (store.size >= MAX_OAUTH_STATES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) {
      store.delete(oldestKey);
    }
  }

  const state = crypto.randomBytes(24).toString("base64url");
  const nonce = crypto.randomBytes(24).toString("base64url");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = sha256Base64Url(codeVerifier);

  store.set(state, {
    nonceHash: sha256Base64Url(nonce),
    codeVerifier,
    expiresAt: now + OAUTH_STATE_TTL_MS,
  });

  return { state, nonce, codeChallenge };
}

export function consumeOAuthChallenge(
  state: string | null,
  nonceCookie: string | null
): { codeVerifier: string } | null {
  if (!state || !nonceCookie) {
    return null;
  }

  const store = getOAuthStateStore();
  const entry = store.get(state);
  store.delete(state);

  if (!entry || entry.expiresAt <= Date.now()) {
    return null;
  }

  const expectedHash = Buffer.from(entry.nonceHash, "base64url");
  const actualHash = sha256Buffer(nonceCookie);

  if (expectedHash.length !== actualHash.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(expectedHash, actualHash)) {
    return null;
  }

  return { codeVerifier: entry.codeVerifier };
}

export function splitFullName(fullName: string): {
  firstName: string;
  lastName: string;
} {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const firstName = (parts[0] || "Usuario").slice(0, 100);
  const lastName = (parts.slice(1).join(" ") || "IDCCA").slice(0, 100);
  return { firstName, lastName };
}

export function sanitizeUsernameBase(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 60);
  return cleaned.length >= 3 ? cleaned : `usuario.${crypto.randomBytes(3).toString("hex")}`;
}
