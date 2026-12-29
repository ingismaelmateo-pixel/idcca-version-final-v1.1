import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Rutas públicas que no requieren autenticación
const publicPaths = [
  "/login",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/me",
  "/api/auth/logout",
  "/api/auth/forgot-password",
  "/api/auth/google",
  "/api/health",
  "/images/",
  "/assets/",
];

const staticAssetPattern = /\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff2?|ttf|css|js|map)$/i;

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get("auth_token")?.value;

  // Permitir archivos estáticos y rutas públicas sin redirección
  if (
    publicPaths.some((p) => path === p || path.startsWith(p)) ||
    staticAssetPattern.test(path)
  ) {
    return NextResponse.next();
  }

  // Si no hay token y no es ruta pública, redirigir a login
  if (!token) {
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