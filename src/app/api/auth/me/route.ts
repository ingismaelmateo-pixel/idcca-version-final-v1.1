import { db } from "@/db";
import { users, members } from "@/db/schema";
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  isDatabaseConfigured,
  toPublicUser,
  verifyAuthToken,
} from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";

export async function GET(req: NextRequest) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ user: null, error: "DATABASE_URL no configurada" }, { status: 200 });
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const decoded = verifyAuthToken(token);
    if (!decoded) {
      cookieStore.set(AUTH_COOKIE_NAME, "", {
        ...getAuthCookieOptions(0, req),
        maxAge: 0,
      });
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const result = await db
      .select({
        id: users.id,
        memberId: users.memberId,
        username: users.username,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
        firstName: members.firstName,
        lastName: members.lastName,
        photoUrl: members.photoUrl,
      })
      .from(users)
      .leftJoin(members, eq(users.memberId, members.id))
      .where(eq(users.id, decoded.id))
      .limit(1);

    const userRow = result[0];
    if (!userRow || userRow.isActive === false) {
      cookieStore.set(AUTH_COOKIE_NAME, "", {
        ...getAuthCookieOptions(0, req),
        maxAge: 0,
      });
      return NextResponse.json({ user: null }, { status: 200 });
    }

    return NextResponse.json({ user: toPublicUser(userRow) });
  } catch (error) {
    console.error("Error en GET /api/auth/me:", error);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}