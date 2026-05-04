const { connectDB } = require('./src/config/database');
const models = require('./src/models');

async function sync() {
  console.log('🔄 Syncing models...');
  try {
    await connectDB(true);
    console.log('✅ Schema sync complete.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Sync failed:', err.message);
    process.exit(1);
  }
}

sync();
