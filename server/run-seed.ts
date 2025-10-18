import { seedAllData } from "./seed-data";

// Seed data for the default user (Conjour)
const userId = "02a866fd-d45f-4b35-8c5e-b30df2eb067b";

console.log("🌱 Starting MentoraI data seeding...");
console.log(`Seeding data for user ID: ${userId}\n`);

seedAllData(userId)
  .then((result) => {
    console.log("\n✨ Seeding complete successfully!");
    console.log(`✅ ${result.trails.length} trails added`);
    console.log(`✅ ${result.recipes.length} recipes added`);
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Seeding failed:", error);
    process.exit(1);
  });
