import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { AdminReviewPanel } from "@/components/AdminReviewPanel";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { submissions } from "@/lib/db/schema";

export const metadata = { title: "Модерация заявок" };

export default async function AdminSubmissionsPage() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "admin") redirect("/");

  const items = await db
    .select({ id: submissions.id, title: submissions.title, status: submissions.status })
    .from(submissions)
    .where(eq(submissions.status, "pending"));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Модерация заявок художников</h1>
      <p className="mt-2 text-sm text-[var(--color-am-muted)]">
        После одобрения работа появится в каталоге, а PDF-отчёт станет доступен покупателям.
      </p>
      <div className="mt-8">
        <AdminReviewPanel items={items} />
      </div>
    </div>
  );
}
