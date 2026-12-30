import { db, getDatabaseErrorMessage } from "@/db";
import { members, users } from "@/db/schema";
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  isDatabaseConfigured,
  signAuthToken,
  splitFullName,
  toPublicUser,
} from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { ilike, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { z } from "zod";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Ingresa tu nombre completo").max(120),
  username: z
    .string()
    .trim()
    .min(3, "El usuario debe tener al menos 3 caracteres")
    .max(60)
    .regex(/^[a-zA-Z0-9._-]+$/, "Solo letras, números, puntos, guiones o guión bajo"),
  email: z.string().trim().email("Correo electrónico inválido").max(150),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").max(128),
});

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
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Datos de registro inválidos" },
        { status: 400 }
      );
    }

    const { fullName, username, email, password } = parsed.data;
    const cleanUsername = username.toLowerCase();
    const cleanEmail = email.toLowerCase();
    const { firstName, lastName } = splitFullName(fullName);
    const passwordHash = await bcrypt.hash(password, 10);
    const maxAgeSeconds = 60 * 60 * 24 * 7;

    const existing = await db
      .select({ id: users.id, username: users.username, email: users.email })
      .from(users)
      .where(or(ilike(users.username, cleanUsername), ilike(users.email, cleanEmail)))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "El usuario o correo electrónico ya está registrado" },
        { status: 409 }
      );
    }

    let memberId: number | null = null;
    try {
      const [newMember] = await db
        .insert(members)
        .values({
          firstName,
          lastName,
          email: cleanEmail,
          status: "active",
        })
        .returning({ id: members.id });
      memberId = newMember?.id ?? null;
    } catch (memberErr) {
      console.warn("No se pudo crear el perfil de miembro asociado:", memberErr);
    }

    const [newUser] = await db
      .insert(users)
      .values({
        memberId,
        username: cleanUsername,
        email: cleanEmail,
        passwordHash,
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
      });

    if (!newUser) {
      return NextResponse.json(
        { error: "No se pudo completar el registro en Neon" },
        { status: 500 }
      );
    }

    const token = signAuthToken(
      {
        id: newUser.id,
        memberId: newUser.memberId,
        role: newUser.role || "user",
        username: newUser.username,
      },
      maxAgeSeconds
    );

    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions(maxAgeSeconds, req));

    return NextResponse.json(
      {
        success: true,
        user: toPublicUser({
          ...newUser,
          firstName,
          lastName,
          photoUrl: null,
        }),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en POST /api/auth/register:", error);
    const dbErr = getDatabaseErrorMessage(error);
    return NextResponse.json({ error: dbErr.message }, { status: dbErr.status });
  }
}
