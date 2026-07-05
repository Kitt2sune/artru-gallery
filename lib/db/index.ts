import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";
import fs from "fs";
import path from "path";

function resolveDatabaseUrl() {
  const raw = process.env.DATABASE_URL ?? "file:./data/artru.db";
  if (!raw.startsWith("file:")) return raw;

  const filePath = raw.replace(/^file:/, "");
  const resolved = path.isAbsolute(filePath)
    ? filePath
    : path.join(process.cwd(), filePath);

  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  return `file:${resolved.replace(/\\/g, "/")}`;
}

const client = createClient({ url: resolveDatabaseUrl() });

export const db = drizzle(client, { schema });
export { schema };
