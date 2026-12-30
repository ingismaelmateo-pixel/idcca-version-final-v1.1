import { db, getDatabaseErrorMessage } from "@/db";
import { users, members } from "@/db/schema";
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  isDatabaseConfigured,
  signAuthToken,
  toPublicUser,
} from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { eq, ilike, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "No hay conexión con Neon: falta configurar DATABASE_URL en Settings > Secrets.",
        },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Solicitud inválida. Envía usuario y contraseña en JSON." },
        { status: 400 }
      );
    }

    const { username, password, rememberMe } = body as {
      username?: unknown;
      password?: unknown;
      rememberMe?: unknown;
    };

    const cleanIdentifier = typeof username === "string" ? username.trim() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!cleanIdentifier || !rawPassword) {
      return NextResponse.json(
        { error: "Ingresa tu usuario o correo electrónico y tu contraseña." },
        { status: 400 }
      );
    }

    const isRemembered = Boolean(rememberMe);
    const maxAgeSeconds = isRemembered ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7;

    const userResult = await db
      .select({
        id: users.id,
        memberId: users.memberId,
        username: users.username,
        email: users.email,
        passwordHash: users.passwordHash,
        role: users.role,
        isActive: users.isActive,
        firstName: members.firstName,
        lastName: members.lastName,
        photoUrl: members.photoUrl,
      })
      .from(users)
      .leftJoin(members, eq(users.memberId, members.id))
      .where(
        or(
          ilike(users.username, cleanIdentifier),
          ilike(users.email, cleanIdentifier)
        )
      )
      .limit(1);

    const userData = userResult[0];

    if (!userData) {
      return NextResponse.json(
        { error: "El usuario o correo electrónico no existe en el sistema." },
        { status: 401 }
      );
    }

    if (userData.isActive === false) {
      return NextResponse.json(
        {
          error:
            "Esta cuenta está desactivada. Contacta al administrador del sistema.",
        },
        { status: 403 }
      );
    }

    if (!userData.passwordHash) {
      return NextResponse.json(
        {
          error:
            "Esta cuenta no tiene contraseña local configurada. Usa 'Continuar con Google' o solicita restablecimiento.",
        },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(rawPassword, userData.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Contraseña incorrecta. Verifica tus credenciales e intenta nuevamente." },
        { status: 401 }
      );
    }

    await db
      .update(users)
      .set({ lastLogin: new Date(), updatedAt: new Date() })
      .where(eq(users.id, userData.id))
      .catch((err) => {
        console.warn("No se pudo actualizar last_login:", err);
      });

    const token = signAuthToken(
      {
        id: userData.id,
        memberId: userData.memberId,
        role: userData.role || "user",
        username: userData.username,
      },
      maxAgeSeconds
    );

    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions(maxAgeSeconds, req));

    return NextResponse.json({
      success: true,
      user: toPublicUser(userData),
    });
  } catch (error) {
    console.error("Error en POST /api/auth/login:", error);
    const dbErr = getDatabaseErrorMessage(error);
    return NextResponse.json({ error: dbErr.message }, { status: dbErr.status });
  }
}