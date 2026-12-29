import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const forgotSchema = z.object({
  email: z.string().trim().email("Ingresa un correo electrónico válido"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = forgotSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Correo inválido" },
        { status: 400 }
      );
    }

    // Respuesta genérica para evitar enumeración de correos registrados.
    // El envío real de correo requiere configurar un proveedor SMTP/Resend.
    return NextResponse.json({
      success: true,
      emailDeliveryConfigured: Boolean(process.env.SMTP_HOST || process.env.RESEND_API_KEY),
      message:
        "Si el correo existe en nuestros registros, recibirás instrucciones para restablecer tu contraseña.",
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo procesar la solicitud" },
      { status: 400 }
    );
  }
}
