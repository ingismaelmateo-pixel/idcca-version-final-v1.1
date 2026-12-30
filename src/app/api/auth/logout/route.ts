import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  verifyMutationOrigin,
} from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: "Origen no autorizado" }, { status: 403 });
  }

  try {
    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE_NAME, "", {
      ...getAuthCookieOptions(0, req),
      maxAge: 0,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
