import { DesignerStudio } from "@/components/DesignerStudio";

export const metadata = { title: "Примерочная дизайнера" };

export default async function DesignerPage({
  searchParams,
}: {
  searchParams: Promise<{ artwork?: string }>;
}) {
  const { artwork } = await searchParams;
  return <DesignerStudio initialArtworkSlug={artwork} />;
}
