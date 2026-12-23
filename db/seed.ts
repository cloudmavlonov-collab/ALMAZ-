import { listReviews } from "../api/queries/shop";

async function seed() {
  console.log("Checking reviews...");
  const rows = await listReviews(1);
  console.log(`Reviews ready: ${rows.total}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
