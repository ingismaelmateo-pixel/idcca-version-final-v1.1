"use client";

import { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { canAccessPath, ROLE_LABELS } from "@/lib/roles";

export default function RoleGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
          <span className="w-5 h-5 border-2 border-blue-200 border-t-blue-700 rounded-full animate-spin" />
          <span>Verificando sesión...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!canAccessPath(pathname, user.role)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-red-100 shadow-lg p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={28} />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Acceso restringido</h2>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            Tu rol actual (<strong>{ROLE_LABELS[user.role] || user.role}</strong>) no tiene permisos para acceder a este módulo.
          </p>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Volver al Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
