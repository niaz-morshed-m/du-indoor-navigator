import { createApp } from './app.js';
import { getConfig } from './config.js';
import { connectDatabase, disconnectDatabase } from './database.js';

async function start() {
  const config = getConfig();
  await connectDatabase(config.mongoUri);
  const app = createApp(config);
  const server = app.listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`);
  });

  let shuttingDown = false;
  async function shutdown() {
    if (shuttingDown) return;
    shuttingDown = true;
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  server.on('error', async (error) => {
    console.error('Server failed:', error.message);
    await disconnectDatabase();
    process.exit(1);
  });
}

start().catch((error) => {
  console.error('Startup failed:', error.message);
  process.exitCode = 1;
});
