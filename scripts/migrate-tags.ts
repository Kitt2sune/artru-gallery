import { createClient } from "@libsql/client";
import fs from "fs";
import path from "path";

async function main() {
  const raw = process.env.DATABASE_URL ?? "file:./data/artru.db";
  const filePath = raw.replace(/^file:/, "");
  const resolved = path.isAbsolute(filePath)
    ? filePath
    : path.join(process.cwd(), filePath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });

  const client = createClient({ url: `file:${resolved.replace(/\\/g, "/")}` });

  const alters = [
    "ALTER TABLE artworks ADD COLUMN width_cm INTEGER",
    "ALTER TABLE artworks ADD COLUMN height_cm INTEGER",
    "ALTER TABLE artworks ADD COLUMN color TEXT",
    "ALTER TABLE artworks ADD COLUMN subject TEXT",
    "ALTER TABLE artworks ADD COLUMN artwork_type TEXT",
    "ALTER TABLE submissions ADD COLUMN color TEXT",
    "ALTER TABLE submissions ADD COLUMN subject TEXT",
    "ALTER TABLE submissions ADD COLUMN artwork_type TEXT",
  ];

  for (const sql of alters) {
    try {
      await client.execute(sql);
      console.log("OK:", sql);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes("duplicate column")) {
        console.log("skip:", sql);
      } else {
        console.error("fail:", sql, msg);
      }
    }
  }
}

main();
