import { db } from "@/db";
import { users } from "@/db/schema";
import { NextRequest, NextResponse } from "next/server";
import { ilike, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "tu_clave_super_secreta_cambia_esto";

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
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Datos de registro inválidos" },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        {
          error:
            "Base de datos no configurada. Provisiona Cloud SQL o define DATABASE_URL para crear cuentas reales.",
        },
        { status: 503 }
      );
    }

    const { fullName, username, email, password } = parsed.data;
    const cleanUsername = username.toLowerCase();
    const cleanEmail = email.toLowerCase();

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

    const passwordHash = await bcrypt.hash(password, 10);

    const [newUser] = await db
      .insert(users)
      .values({
        username: cleanUsername,
        email: cleanEmail,
        passwordHash,
        role: "user",
        isActive: true,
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
        { error: "No se pudo completar el registro en la base de datos" },
        { status: 500 }
      );
    }

    const nameParts = fullName.split(/\s+/);
    const firstName = nameParts[0] || fullName;
    const lastName = nameParts.slice(1).join(" ") || null;

    const token = jwt.sign(
      {
        id: newUser.id,
        memberId: newUser.memberId,
        role: newUser.role,
        username: newUser.username,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const cookieStore = await cookies();
    cookieStore.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          id: newUser.id,
          memberId: newUser.memberId,
          username: newUser.username,
          email: newUser.email,
          role: newUser.role,
          firstName,
          lastName,
          photoUrl: null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en POST /api/auth/register:", error);
    return NextResponse.json(
      { error: "Error interno al registrar la cuenta" },
      { status: 500 }
    );
  }
}
