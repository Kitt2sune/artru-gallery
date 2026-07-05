import { syncFittingCatalog } from "../lib/fitting/sync-catalog";

async function main() {
  const n = await syncFittingCatalog();
  console.log(`Synced ${n} artworks to backend/data/artworks.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
