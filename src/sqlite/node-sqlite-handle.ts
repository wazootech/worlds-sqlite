import { createRequire } from "node:module";
import type { AnySyncSqliteHandle } from "./any-sync-sqlite-handle.ts";
import { requireBase } from "./rdfjs-store/require-base.ts";

/**
 * createNodeSqliteHandle opens the default handle for SqliteStore and
 * createSqliteWorldsSdk. Resolve node:sqlite only when neither a handle nor
 * a factory was supplied, so runtimes without the builtin can inject one.
 */
export function createNodeSqliteHandle(path: string): AnySyncSqliteHandle {
  const { DatabaseSync } = createRequire(requireBase(import.meta.url))(
    "node:sqlite",
  ) as typeof import("node:sqlite");
  try {
    return new DatabaseSync(path, { allowExtension: true });
  } catch (error) {
    // Bun with macOS system SQLite can reject the option at open time.
    if (!(
      error instanceof Error &&
      "code" in error &&
      error.code === "ERR_LOAD_SQLITE_EXTENSION"
    ))
      throw error;
    return new DatabaseSync(path);
  }
}
