import { isDatabaseConfigured } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const databaseConfigured = isDatabaseConfigured();
  const googleConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return NextResponse.json({
    databaseConfigured,
    googleConfigured,
  });
}
