import { getConfig } from './config.js';
import { connectDatabase, disconnectDatabase } from './database.js';
import { seedDemoData } from './seedData.js';

async function seed() {
  const config = getConfig();
  await connectDatabase(config.mongoUri);
  try {
    await seedDemoData();
    console.log('Arts Building demo data is ready.');
  } finally {
    await disconnectDatabase();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
});
