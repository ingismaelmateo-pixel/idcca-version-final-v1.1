import { db } from "@/db";
import { users, members, roleEnum } from "@/db/schema";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { eq, count, desc, sql } from "drizzle-orm";

async function requireAdminRole() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  const decoded = token ? verifyAuthToken(token) : null;
  if (!decoded) {
    return { ok: false as const, status: 401, error: "No autenticado" };
  }
  if (decoded.role !== "admin" && decoded.role !== "pastor_general") {
    return { ok: false as const, status: 403, error: "No tienes permisos para gestionar usuarios" };
  }
  return { ok: true as const, user: decoded };
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminRole();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "";
    const limit = parseInt(searchParams.get("limit") || "50");

    let whereClause = undefined;

    if (search) {
      whereClause = sql`(${users.username} ILIKE ${`%${search}%`} OR ${members.firstName} ILIKE ${`%${search}%`} OR ${members.lastName} ILIKE ${`%${search}%`})`;
    }

    if (role) {
      const foundRole = roleEnum.enumValues.find((v) => v === role);
      if (foundRole) {
        const roleCondition = eq(users.role, foundRole);
        whereClause = whereClause ? sql`${whereClause} AND ${roleCondition}` : roleCondition;
      }
    }

    const staffList = await db
      .select({
        id: users.id,
        memberId: users.memberId,
        username: users.username,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
        lastLogin: users.lastLogin,
        createdAt: users.createdAt,
        firstName: members.firstName,
        lastName: members.lastName,
        photoUrl: members.photoUrl,
        phone: members.cellPhone,
      })
      .from(users)
      .leftJoin(members, eq(users.memberId, members.id))
      .where(whereClause)
      .orderBy(desc(users.createdAt))
      .limit(limit);

    const totalStaffResult = await db.select({ count: count() }).from(users);
    const activeStaffResult = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.isActive, true));
    const adminCountResult = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, "admin"));

    return NextResponse.json({
      staff: staffList,
      kpis: {
        total: totalStaffResult[0]?.count || 0,
        active: activeStaffResult[0]?.count || 0,
        admins: adminCountResult[0]?.count || 0,
      },
    });
  } catch (error) {
    console.error("Error GET HR:", error);
    return NextResponse.json({ error: "Error al cargar personal" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminRole();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const { memberId, username, email, passwordHash, password, role } = body;

    if (!memberId || !username || !email || !role) {
      return NextResponse.json({ error: "Faltan datos requeridos" }, { status: 400 });
    }

    const existingUser = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, String(username).trim()));

    if (existingUser.length > 0) {
      return NextResponse.json({ error: "El nombre de usuario ya existe" }, { status: 409 });
    }

    const rawPassword = String(password || passwordHash || "").trim();
    if (rawPassword.length < 6) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 6 caracteres" },
        { status: 400 }
      );
    }

    const hashed = await bcrypt.hash(rawPassword, 10);

    const [newStaff] = await db
      .insert(users)
      .values({
        memberId: parseInt(String(memberId), 10),
        username: String(username).trim(),
        email: String(email).trim().toLowerCase(),
        passwordHash: hashed,
        role: role as (typeof roleEnum.enumValues)[number],
        isActive: true,
      })
      .returning({
        id: users.id,
        memberId: users.memberId,
        username: users.username,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
      });

    return NextResponse.json(newStaff, { status: 201 });
  } catch (error) {
    console.error("Error POST HR:", error);
    return NextResponse.json({ error: "Error al crear el usuario" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminRole();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const id = parseInt(searchParams.get("id") || "0");
    const body = await req.json();

    if (!id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 });
    }

    const updateValues: Partial<typeof users.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (body.role !== undefined) updateValues.role = body.role;
    if (body.isActive !== undefined) updateValues.isActive = Boolean(body.isActive);
    if (body.username !== undefined) updateValues.username = String(body.username).trim();
    if (body.email !== undefined) updateValues.email = String(body.email).trim().toLowerCase();
    if (body.password && String(body.password).trim().length >= 6) {
      updateValues.passwordHash = await bcrypt.hash(String(body.password).trim(), 10);
    }

    const [updatedStaff] = await db
      .update(users)
      .set(updateValues)
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        memberId: users.memberId,
        username: users.username,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
      });

    return NextResponse.json(updatedStaff);
  } catch (error) {
    console.error("Error PUT HR:", error);
    return NextResponse.json({ error: "Error al actualizar" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminRole();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const id = parseInt(searchParams.get("id") || "0");

    if (!id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 });
    }

    await db.delete(users).where(eq(users.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error DELETE HR:", error);
    return NextResponse.json({ error: "Error al eliminar" }, { status: 500 });
  }
}