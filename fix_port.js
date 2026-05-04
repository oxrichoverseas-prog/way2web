const { Client } = require('ssh2');

const VPS = { 
  host: '193.203.162.239', 
  port: 22, 
  username: 'root', 
  password: '&BZaGNNV1Qukv)Gr.Tz2' 
};

async function run() {
  console.log('🛠️ Fixing Backend Port (5005 -> 5000)...');
  const conn = new Client();
  try {
    await new Promise((resolve, reject) => {
      conn.on('ready', () => {
        const cmds = [
          'sed -i "s/PORT=.*/PORT=5000/" /www/wwwroot/way2vidyalaya.in/backend/.env',
          'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
          'pm2 restart w2v-backend'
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
