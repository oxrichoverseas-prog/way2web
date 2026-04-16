const { sequelize } = require('./src/config/database');
const fs = require('fs');

async function run() {
  await sequelize.authenticate();
  console.log('Connected to VPS database for logo updates.');
  const sql = fs.readFileSync('fix_logos.sql', 'utf8');
  const commands = sql.split(';').filter(c => c.trim().length > 0);
  
  let successCount = 0;
  for (const cmd of commands) {
    try {
      await sequelize.query(cmd);
      successCount++;
    } catch (e) {
      console.error('Error on command', cmd, e);
    }
  }
  
  console.log(`Successfully executed ${successCount} logo mapping updates!`);
  process.exit(0);
}

run();
