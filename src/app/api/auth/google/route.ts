import {
  OAUTH_CALLBACK_PATH,
  OAUTH_NONCE_COOKIE_NAME,
  createOAuthChallenge,
  getOAuthRedirectUri,
  isSecureRequest,
} from "@/lib/auth";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = getOAuthRedirectUri(req);

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      {
        configured: false,
        redirectUri,
        error:
          "El acceso con Google requiere configurar GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en Settings > Secrets.",
      },
      { status: 503 }
    );
  }

  const { state, nonce, codeChallenge } = createOAuthChallenge();
  const secure = isSecureRequest(req);

  const cookieStore = await cookies();
  cookieStore.set(OAUTH_NONCE_COOKIE_NAME, nonce, {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
    ...(secure ? { partitioned: true } : {}),
    path: OAUTH_CALLBACK_PATH,
    maxAge: 600,
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "online",
    prompt: "select_account",
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });

  return NextResponse.json({
    configured: true,
    url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
  });
}
