export type AppRole =
  | "pastor_general"
  | "pastor"
  | "admin"
  | "secretary"
  | "treasurer"
  | "leader"
  | "teacher"
  | "reception"
  | "user";

export const ROLE_LABELS: Record<string, string> = {
  pastor_general: "Pastor General",
  pastor: "Pastor",
  admin: "Administrador",
  secretary: "Secretario/a",
  treasurer: "Tesorero/a",
  leader: "Líder",
  teacher: "Maestro/a",
  reception: "Recepcionista",
  user: "Usuario",
};

const ALL_ROLES: AppRole[] = [
  "admin",
  "pastor_general",
  "pastor",
  "secretary",
  "treasurer",
  "leader",
  "teacher",
  "reception",
  "user",
];

const ROUTE_ROLE_MATRIX: Array<{ prefix: string; roles: AppRole[] }> = [
  { prefix: "/dashboard", roles: ALL_ROLES },
  { prefix: "/configuracion", roles: ALL_ROLES },
  { prefix: "/miembros", roles: ["admin", "pastor_general", "pastor", "secretary", "leader"] },
  { prefix: "/visitantes", roles: ["admin", "pastor_general", "pastor", "secretary", "reception"] },
  { prefix: "/ministerios", roles: ["admin", "pastor_general", "pastor", "leader"] },
  { prefix: "/escuela-biblica", roles: ["admin", "pastor_general", "pastor", "teacher"] },
  { prefix: "/escuela-dominical", roles: ["admin", "pastor_general", "pastor", "teacher"] },
  { prefix: "/sermones", roles: ["admin", "pastor_general", "pastor", "user"] },
  { prefix: "/biblioteca", roles: ["admin", "pastor_general", "pastor", "user"] },
  { prefix: "/eventos", roles: ["admin", "pastor_general", "pastor", "reception", "user"] },
  { prefix: "/asistencia", roles: ["admin", "pastor_general", "pastor", "secretary"] },
  { prefix: "/agenda-pastoral", roles: ["admin", "pastor_general", "pastor"] },
  { prefix: "/finanzas", roles: ["admin", "pastor_general", "pastor", "treasurer"] },
  { prefix: "/tesoreria", roles: ["admin", "pastor_general", "pastor", "treasurer"] },
  { prefix: "/inventario", roles: ["admin", "pastor_general", "pastor"] },
  { prefix: "/rrhh", roles: ["admin", "pastor_general"] },
  { prefix: "/oraciones", roles: ["admin", "pastor_general", "pastor", "user"] },
  { prefix: "/consejeria", roles: ["admin", "pastor_general", "pastor"] },
  { prefix: "/comunicacion", roles: ["admin", "pastor_general", "pastor", "secretary"] },
  { prefix: "/anuncios", roles: ["admin", "pastor_general", "pastor", "secretary"] },
  { prefix: "/reportes", roles: ["admin", "pastor_general", "pastor", "treasurer"] },
  { prefix: "/documentos", roles: ["admin", "pastor_general", "pastor", "secretary"] },
  { prefix: "/ia-asistente", roles: ["admin", "pastor_general", "pastor"] },
];

export function canAccessPath(pathname: string | null | undefined, role: string | null | undefined): boolean {
  if (!pathname || pathname === "/" || pathname === "/login") return true;
  const userRole = (role || "user") as AppRole;
  const match = ROUTE_ROLE_MATRIX.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );
  if (!match) return true;
  return match.roles.includes(userRole);
}
