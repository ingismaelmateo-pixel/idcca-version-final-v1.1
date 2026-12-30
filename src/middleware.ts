import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_COOKIE_NAME = "auth_token";

const publicPaths = [
  "/login",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/me",
  "/api/auth/logout",
  "/api/auth/forgot-password",
  "/api/auth/google",
  "/api/auth/status",
  "/api/health",
  "/images/",
  "/assets/",
];

const staticAssetPattern = /\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff2?|ttf|css|js|map)$/i;

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const padded = base64Url.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (base64Url.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getEdgeJwtSecret(): Promise<string | null> {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) return configured;

  const dbUrl = process.env.DATABASE_URL?.trim();
  if (!dbUrl) return null;

  const data = new TextEncoder().encode(`idcca-jwt-v1:${dbUrl}`);
  const hashBuf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function isValidJwtToken(token: string): Promise<boolean> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const [headerB64, payloadB64, sigB64] = parts;
    if (!headerB64 || !payloadB64 || !sigB64) return false;

    const payloadJson = new TextDecoder().decode(base64UrlToUint8Array(payloadB64));
    const payload = JSON.parse(payloadJson) as { id?: unknown; exp?: number };
    if (!payload || typeof payload.id !== "number" || payload.id <= 0) {
      return false;
    }
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return false;
    }

    const secret = await getEdgeJwtSecret();
    if (!secret) {
      return true;
    }

    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const sigBytes = base64UrlToUint8Array(sigB64);
    const signedData = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
    return await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      signedData
    );
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (
    publicPaths.some((p) => path === p || path.startsWith(p)) ||
    staticAssetPattern.test(path)
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const isValid = token ? await isValidJwtToken(token) : false;

  if (!isValid) {
    if (path.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Sesión no autorizada o expirada. Inicia sesión nuevamente." },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|assets/).*)",
  ],
};