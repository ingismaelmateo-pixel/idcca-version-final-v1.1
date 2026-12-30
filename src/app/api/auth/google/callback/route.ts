import crypto from "crypto";
import { db } from "@/db";
import { members, users } from "@/db/schema";
import {
  AUTH_COOKIE_NAME,
  OAUTH_CALLBACK_PATH,
  OAUTH_NONCE_COOKIE_NAME,
  consumeOAuthChallenge,
  getAuthCookieOptions,
  getOAuthRedirectUri,
  isDatabaseConfigured,
  isSecureRequest,
  sanitizeUsernameBase,
  signAuthToken,
  splitFullName,
} from "@/lib/auth";
import { eq, ilike } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

function buildPopupHtml(
  type: "OAUTH_AUTH_SUCCESS" | "OAUTH_AUTH_ERROR",
  message: string
): NextResponse {
  const safeMessage = message
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  const jsonPayload = JSON.stringify({ type, message }).replace(/</g, "\\u003c");
  const redirectTarget = type === "OAUTH_AUTH_SUCCESS" ? "/dashboard" : "/login";

  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Autenticación Google — IDCCA</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #0b1f44; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; text-align: center; }
      .box { max-width: 360px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2); border-radius: 16px; padding: 24px; }
      p { font-size: 14px; line-height: 1.5; margin: 0; }
    </style>
  </head>
  <body>
    <div class="box"><p>${safeMessage}</p></div>
    <script>
      (function () {
        var payload = ${jsonPayload};
        if (window.opener && !window.opener.closed) {
          try {
            window.opener.postMessage(payload, window.location.origin);
          } catch (e) {}
          setTimeout(function () { window.close(); }, 250);
        } else {
          window.location.href = ${JSON.stringify(redirectTarget)};
        }
      })();
    </script>
  </body>
</html>`;

  return new NextResponse(html, {
    status: type === "OAUTH_AUTH_SUCCESS" ? 200 : 400,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function clearNonceCookie(req: NextRequest) {
  const secure = isSecureRequest(req);
  const cookieStore = await cookies();
  cookieStore.set(OAUTH_NONCE_COOKIE_NAME, "", {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
    ...(secure ? { partitioned: true } : {}),
    path: OAUTH_CALLBACK_PATH,
    maxAge: 0,
  });
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const oauthError = searchParams.get("error");
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  const cookieStore = await cookies();
  const nonceCookie = cookieStore.get(OAUTH_NONCE_COOKIE_NAME)?.value ?? null;
  await clearNonceCookie(req);

  if (oauthError) {
    return buildPopupHtml(
      "OAUTH_AUTH_ERROR",
      "El acceso con Google fue cancelado o denegado."
    );
  }

  if (!isDatabaseConfigured()) {
    return buildPopupHtml(
      "OAUTH_AUTH_ERROR",
      "No hay conexión con Neon: falta configurar DATABASE_URL en Settings > Secrets."
    );
  }

  const challenge = consumeOAuthChallenge(state, nonceCookie);
  if (!challenge || !code) {
    return buildPopupHtml(
      "OAUTH_AUTH_ERROR",
      "Sesión de autenticación inválida o expirada. Intenta nuevamente."
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return buildPopupHtml(
      "OAUTH_AUTH_ERROR",
      "Faltan GOOGLE_CLIENT_ID o GOOGLE_CLIENT_SECRET en la configuración del servidor."
    );
  }

  try {
    const redirectUri = getOAuthRedirectUri(req);
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: challenge.codeVerifier,
      }),
      signal: AbortSignal.timeout(10000),
    });

    const tokenData = await tokenRes.json().catch(() => null);
    if (!tokenRes.ok || !tokenData?.access_token) {
      console.error("Google token exchange failed:", tokenRes.status);
      return buildPopupHtml(
        "OAUTH_AUTH_ERROR",
        "No se pudo validar el código de autorización con Google."
      );
    }

    const profileRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
        signal: AbortSignal.timeout(10000),
      }
    );

    const profile = await profileRes.json().catch(() => null);
    if (
      !profileRes.ok ||
      !profile?.email ||
      profile.email_verified === false
    ) {
      return buildPopupHtml(
        "OAUTH_AUTH_ERROR",
        "Google no devolvió un correo electrónico verificado."
      );
    }

    const cleanEmail = String(profile.email).trim().toLowerCase();
    const fullName = String(profile.name || cleanEmail.split("@")[0] || "Usuario");
    const pictureUrl =
      typeof profile.picture === "string" &&
      /^https:\/\//i.test(profile.picture)
        ? profile.picture
        : null;

    const existingRows = await db
      .select({
        id: users.id,
        memberId: users.memberId,
        username: users.username,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
      })
      .from(users)
      .where(ilike(users.email, cleanEmail))
      .limit(1);

    const found = existingRows[0];
    let userRecord: {
      id: number;
      memberId: number | null;
      username: string;
      email: string;
      role: string | null;
      isActive: boolean | null;
    };

    if (found) {
      if (found.isActive === false) {
        return buildPopupHtml(
          "OAUTH_AUTH_ERROR",
          "Tu cuenta se encuentra inactiva. Contacta al administrador."
        );
      }
      await db
        .update(users)
        .set({ lastLogin: new Date(), updatedAt: new Date() })
        .where(eq(users.id, found.id))
        .catch(() => undefined);
      userRecord = found;
    } else {
      const { firstName, lastName } = splitFullName(fullName);
      let memberId: number | null = null;
      try {
        const [newMember] = await db
          .insert(members)
          .values({
            firstName,
            lastName,
            email: cleanEmail,
            photoUrl: pictureUrl,
            status: "active",
          })
          .returning({ id: members.id });
        memberId = newMember?.id ?? null;
      } catch (memberErr) {
        console.warn("No se pudo crear el perfil de miembro desde Google:", memberErr);
      }

      const baseUsername = sanitizeUsernameBase(cleanEmail.split("@")[0] || "usuario");
      let chosenUsername = baseUsername;
      const usernameTaken = await db
        .select({ id: users.id })
        .from(users)
        .where(ilike(users.username, chosenUsername))
        .limit(1);

      if (usernameTaken.length > 0) {
        chosenUsername = `${baseUsername.slice(0, 50)}.${crypto
          .randomBytes(2)
          .toString("hex")}`;
      }

      const [created] = await db
        .insert(users)
        .values({
          memberId,
          username: chosenUsername,
          email: cleanEmail,
          passwordHash: null,
          role: "user",
          isActive: true,
          lastLogin: new Date(),
        })
        .returning({
          id: users.id,
          memberId: users.memberId,
          username: users.username,
          email: users.email,
          role: users.role,
          isActive: users.isActive,
        });

      if (!created) {
        return buildPopupHtml(
          "OAUTH_AUTH_ERROR",
          "No se pudo crear la cuenta en la base de datos Neon."
        );
      }
      userRecord = created;
    }

    const maxAgeSeconds = 60 * 60 * 24 * 7;
    const token = signAuthToken(
      {
        id: userRecord.id,
        memberId: userRecord.memberId,
        role: userRecord.role || "user",
        username: userRecord.username,
      },
      maxAgeSeconds
    );

    const response = buildPopupHtml(
      "OAUTH_AUTH_SUCCESS",
      "Autenticación exitosa. Cerrando ventana..."
    );
    response.cookies.set(
      AUTH_COOKIE_NAME,
      token,
      getAuthCookieOptions(maxAgeSeconds, req)
    );
    return response;
  } catch (error) {
    console.error("Error en GET /api/auth/google/callback:", error);
    return buildPopupHtml(
      "OAUTH_AUTH_ERROR",
      "Ocurrió un error al completar el acceso con Google. Intenta nuevamente."
    );
  }
}
