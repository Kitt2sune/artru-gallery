import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function saveUpload(file: File, subdir: string): Promise<string> {
  const ext = path.extname(file.name) || ".jpg";
  const safe = `${randomUUID()}${ext}`;
  const dir = path.join(UPLOAD_DIR, subdir);
  await fs.mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(dir, safe), buffer);
  return `/uploads/${subdir}/${safe}`;
}

export { slugify } from "@/lib/artwork-slug";