console.log("🌱 Seed file started");

import { seedOptionTypes } from "./seed/optionTypes.js";

async function main() {
  console.log("➡️ Seeding OptionTypes...");
  await seedOptionTypes();
  console.log("✅ Seed logic finished");
}

main()
  .then(() => {
    console.log("🌱 Database seeding completed");
    process.exit(0);
  })
  .catch((e) => {
    console.error("❌ Seed failed", e);
    process.exit(1);
  });
