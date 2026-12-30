import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type DbClient = ReturnType<typeof drizzle<typeof schema>>;

function createChainableQuery(defaultValue: unknown = []) {
  const chain: Record<string | symbol, unknown> = {};
  const proxy: unknown = new Proxy(chain, {
    get(_target, prop) {
      if (prop === "then") {
        return (onFulfilled?: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) =>
          Promise.resolve(defaultValue).then(onFulfilled, onRejected);
      }
      if (prop === "catch") {
        return (onRejected?: (e: unknown) => unknown) =>
          Promise.resolve(defaultValue).catch(onRejected);
      }
      if (prop === "finally") {
        return (onFinally?: () => void) =>
          Promise.resolve(defaultValue).finally(onFinally);
      }
      if (typeof prop === "symbol") {
        return undefined;
      }
      return () => proxy;
    },
  });
  return proxy;
}

function createUninitializedDb(reason: string): DbClient {
  const rejectQuery = () => Promise.reject(new Error(reason));
  const noOp = {
    findMany: rejectQuery,
    findFirst: rejectQuery,
    findUnique: rejectQuery,
    create: rejectQuery,
    update: rejectQuery,
    delete: rejectQuery,
  };

  const mock = new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "query") {
          return new Proxy({}, { get: () => noOp });
        }
        if (prop === "execute") {
          return rejectQuery;
        }
        if (prop === "transaction") {
          return rejectQuery;
        }
        if (
          prop === "select" ||
          prop === "selectDistinct" ||
          prop === "selectDistinctOn" ||
          prop === "insert" ||
          prop === "update" ||
          prop === "delete" ||
          prop === "with"
        ) {
          return () => createChainableQuery(Promise.reject(new Error(reason)));
        }
        if (typeof prop === "symbol") {
          return undefined;
        }
        return rejectQuery;
      },
    }
  );

  return mock as DbClient;
}

let db: DbClient;
let dbInitError: string | null = null;

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  dbInitError = "DATABASE_URL no está configurada en las variables de entorno (Settings > Secrets).";
  db = createUninitializedDb(dbInitError);
} else {
  try {
    const sql = neon(databaseUrl);
    db = drizzle(sql, { schema });
  } catch (err) {
    dbInitError =
      err instanceof Error
        ? `Error al inicializar el cliente de Neon: ${err.message}`
        : "Error desconocido al inicializar el cliente de Neon.";
    db = createUninitializedDb(dbInitError);
  }
}

export function getDbInitError(): string | null {
  return dbInitError;
}

export function getDatabaseErrorMessage(error: unknown): {
  status: number;
  message: string;
} {
  if (!process.env.DATABASE_URL?.trim()) {
    return {
      status: 503,
      message:
        "No hay conexión con Neon: falta configurar DATABASE_URL en Settings > Secrets.",
    };
  }

  const errObj = error as { code?: string; message?: string; cause?: { code?: string; message?: string } } | null;
  const pgCode = errObj?.code || errObj?.cause?.code;
  const rawMsg = (errObj?.message || errObj?.cause?.message || "").toLowerCase();

  if (pgCode === "28P01" || rawMsg.includes("password authentication failed")) {
    return {
      status: 503,
      message:
        "Error de conexión con Neon: credenciales inválidas en DATABASE_URL.",
    };
  }

  if (pgCode === "3D000" || (rawMsg.includes("database") && rawMsg.includes("does not exist"))) {
    return {
      status: 503,
      message:
        "Error de conexión con Neon: la base de datos especificada en DATABASE_URL no existe.",
    };
  }

  if (pgCode === "42P01" || (rawMsg.includes("relation") && rawMsg.includes("does not exist"))) {
    return {
      status: 503,
      message:
        "Error de esquema en Neon: la tabla de usuarios no existe en la base de datos.",
    };
  }

  if (pgCode === "42703" || (rawMsg.includes("column") && rawMsg.includes("does not exist"))) {
    return {
      status: 503,
      message:
        "Error de esquema en Neon: falta una columna esperada en la tabla de usuarios.",
    };
  }

  if (
    rawMsg.includes("enotfound") ||
    rawMsg.includes("econnrefused") ||
    rawMsg.includes("etimedout") ||
    rawMsg.includes("fetch failed") ||
    rawMsg.includes("network") ||
    rawMsg.includes("neon") ||
    rawMsg.includes("ssl") ||
    rawMsg.includes("socket") ||
    rawMsg.includes("connect")
  ) {
    return {
      status: 503,
      message:
        "No se pudo conectar con la base de datos Neon. Verifica la conectividad de red y DATABASE_URL.",
    };
  }

  return {
    status: 500,
    message: "Error interno al consultar la base de datos Neon.",
  };
}

export { db };