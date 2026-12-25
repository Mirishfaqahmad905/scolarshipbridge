import { initializeDatabase } from './services/initData.js';

async function runSeed() {
  console.log('🌱 [Seed] Starting ScholarBridge MongoDB seed...');
  try {
    await initializeDatabase(true);
    console.log('✅ [Seed] Database seeded successfully into backend/data/');
    process.exit(0);
  } catch (err) {
    console.error('❌ [Seed] Error during seeding:', err);
    process.exit(1);
  }
}

runSeed();
