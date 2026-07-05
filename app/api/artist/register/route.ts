import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { artistProfiles, users } from "@/lib/db/schema";
import { slugify } from "@/lib/upload";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2).optional(),
  pseudonym: z.string().min(2),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    return NextResponse.json({ error: "Email уже зарегистрирован" }, { status: 409 });
  }

  const userId = crypto.randomUUID();
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  await db.insert(users).values({
    id: userId,
    email,
    passwordHash,
    name: parsed.data.name ?? parsed.data.pseudonym,
    role: "artist",
  });

  let slug = slugify(parsed.data.pseudonym);
  const [slugTaken] = await db
    .select()
    .from(artistProfiles)
    .where(eq(artistProfiles.slug, slug))
    .limit(1);
  if (slugTaken) slug = `${slug}-${userId.slice(0, 6)}`;

  await db.insert(artistProfiles).values({
    userId,
    pseudonym: parsed.data.pseudonym,
    slug,
    bio: "",
  });

  return NextResponse.json({ ok: true });
}
