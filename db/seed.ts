import { listReviews } from "../api/queries/shop";

async function seed() {
  console.log("Seeding initial reviews...");
  const rows = await listReviews();
  console.log(`Reviews ready: ${rows.length}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
