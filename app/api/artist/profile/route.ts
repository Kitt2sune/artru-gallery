import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getArtistProfileByUserId } from "@/lib/artist/service";
import { db } from "@/lib/db";
import { artistProfiles } from "@/lib/db/schema";
import { requireArtist } from "@/lib/session";
import { saveUpload, slugify } from "@/lib/upload";

const schema = z.object({
  pseudonym: z.string().min(2),
  bio: z.string().min(20),
  city: z.string().optional(),
});

export async function GET() {
  try {
    const user = await requireArtist();
    const profile = await getArtistProfileByUserId(user.id);
    return NextResponse.json({ profile });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function PUT(req: Request) {
  try {
    const user = await requireArtist();
    const profile = await getArtistProfileByUserId(user.id);
    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

    const contentType = req.headers.get("content-type") ?? "";
    let pseudonym: string;
    let bio: string;
    let city: string | undefined;
    let photoUrl: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const fd = await req.formData();
      pseudonym = String(fd.get("pseudonym") ?? profile.pseudonym);
      bio = String(fd.get("bio") ?? profile.bio ?? "");
      city = fd.get("city") ? String(fd.get("city")) : profile.city ?? undefined;
      const photo = fd.get("photo");
      if (photo instanceof File && photo.size > 0) {
        photoUrl = await saveUpload(photo, "artists");
      }
    } else {
      const body = await req.json();
      const parsed = schema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
      }
      pseudonym = parsed.data.pseudonym;
      bio = parsed.data.bio;
      city = parsed.data.city;
    }

    await db
      .update(artistProfiles)
      .set({
        pseudonym,
        bio,
        city: city ?? null,
        photoUrl: photoUrl ?? profile.photoUrl,
        slug: slugify(pseudonym),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(artistProfiles.id, profile.id));

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
