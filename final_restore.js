const { Client } = require('ssh2');

const VPS = { 
  host: '193.203.162.239', 
  port: 22, 
  username: 'root', 
  password: '&BZaGNNV1Qukv)Gr.Tz2' 
};

async function run() {
  console.log('🛠️ Creating Database and Running Import...');
  const conn = new Client();
  try {
    await new Promise((resolve, reject) => {
      conn.on('ready', () => {
        const cmds = [
          'mysql -u root -p"8c49d86b279f9435" -e "CREATE DATABASE IF NOT EXISTS u615253054_way2;"',
          'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
          'cd /www/wwwroot/way2vidyalaya.in/backend',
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
