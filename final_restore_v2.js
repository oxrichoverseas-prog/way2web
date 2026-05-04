const { Client } = require('ssh2');

const VPS = { 
  host: '193.203.162.239', 
  port: 22, 
  username: 'root', 
  password: '&BZaGNNV1Qukv)Gr.Tz2' 
};

async function run() {
  console.log('🔄 Syncing Schema and Importing Data...');
  const conn = new Client();
  try {
    await new Promise((resolve, reject) => {
      conn.on('ready', () => {
        const cmds = [
          'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
          'cd /www/wwwroot/way2vidyalaya.in/backend',
          // 1. Sync Schema
          'export NODE_ENV=production',
          'node -e "require(\'./src/config/database\').connectDB(true).then(() => process.exit(0))"',
          // 2. Import Data
          'node import_to_live.js'
        ].join(' && ');

        conn.exec(cmds, (err, stream) => {
          if (err) return reject(err);
          stream.on('close', resolve).on('data', d => process.stdout.write(d)).stderr.on('data', d => process.stderr.write(d));
        });
      }).on('error', reject).connect(VPS);
    });
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    conn.end();
  }
}

run();
