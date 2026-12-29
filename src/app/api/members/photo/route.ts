import { db } from "@/db";
import { members } from "@/db/schema";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";

// Mocked in-memory blob storage (replaces @vercel/blob)
const blobStore = new Map<string, { url: string; contentType: string; size: number }>();

async function putBlob(
  pathname: string,
  body: Buffer,
  options: { contentType: string },
  fallbackUrl: string
) {
  const entry = { url: fallbackUrl, contentType: options.contentType, size: body.length };
  blobStore.set(pathname, entry);
  return entry;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { memberId, photoUrl } = body;

    if (!memberId || !photoUrl) {
      return NextResponse.json(
        { error: "memberId y photoUrl son obligatorios" },
        { status: 400 }
      );
    }

    // photoUrl llega como base64 (ej: "data:image/png;base64,AAAA...")
    // Lo convertimos a un archivo binario para poder subirlo.
    const matches = String(photoUrl).match(/^data:(image\/\w+);base64,(.+)$/);
    if (!matches) {
      return NextResponse.json(
        { error: "Formato de imagen inválido" },
        { status: 400 }
      );
    }

    const mimeType = matches[1]; // ej: "image/png"
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, "base64");
    const extension = mimeType.split("/")[1] || "jpg";

    // Almacenamiento en memoria (reemplaza Vercel Blob en entorno local)
    const blob = await putBlob(
      `members/${memberId}-${Date.now()}.${extension}`,
      buffer,
      { contentType: mimeType },
      String(photoUrl)
    );

    // Guardamos solo el LINK (blob.url) en la base de datos
    await db
      .update(members)
      .set({ photoUrl: blob.url })
      .where(eq(members.id, parseInt(String(memberId), 10)));

    return NextResponse.json({ success: true, photoUrl: blob.url });
  } catch (error) {
    console.error("Error al actualizar la foto:", error);
    return NextResponse.json(
      { error: "Error interno al guardar la foto" },
      { status: 500 }
    );
  }
}