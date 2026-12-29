import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type MockDb = ReturnType<typeof drizzle<typeof schema>>;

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

function createMockDb(): MockDb {
  console.warn("[AI Studio] Database not connected — using in-memory mock");
  const noOp = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (d?: { data?: unknown }) => d?.data ?? {},
    update: async (d?: { data?: unknown }) => d?.data ?? {},
    delete: async () => ({}),
  };

  const mock = new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "query") {
          return new Proxy({}, { get: () => noOp });
        }
        if (prop === "execute") {
          return async () => ({ rows: [], rowCount: 0 });
        }
        if (prop === "transaction") {
          return async (fn: (tx: MockDb) => Promise<unknown>) => fn(mock as MockDb);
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
          return () => createChainableQuery([]);
        }
        if (typeof prop === "symbol") {
          return undefined;
        }
        return async () => [];
      },
    }
  );

  return mock as MockDb;
}

let db: MockDb;
try {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    db = createMockDb();
  } else {
    const sql = neon(databaseUrl);
    db = drizzle(sql, { schema });
  }
} catch {
  db = createMockDb();
}

export { db };