const { Client } = require('ssh2');

const conn = new Client();
const SSH_CONFIG = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

function runCmd(conn, cmd) {
  return new Promise((resolve, reject) => {
    let out = '';
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      stream.on('data', d => { out += d.toString(); });
      stream.stderr.on('data', d => { out += d.toString(); });
      stream.on('close', () => resolve(out));
    });
  });
}

async function patch() {
  return new Promise((resolve, reject) => {
    conn.on('ready', async () => {
      console.log('=== SSH Connected ===\\n');
      const base = '/home/u615253054/domains/way2vidyalaya.in/public_html';

      try {
        console.log('--- Replacing localhost:5005 in .next directory ---');
        const replaceCmd = `
          cd ${base}
          # Find all JS/JSON/TS/TSX/HTML files in .next and replace localhost:5005 and localhost:5000
          find .next -type f -regex ".*\\.\\(js\\|json\\|html\\)" -exec sed -i 's|http://localhost:5005|https://way2vidyalaya.in|g' {} +
          find .next -type f -regex ".*\\.\\(js\\|json\\|html\\)" -exec sed -i 's|http://localhost:5000|https://way2vidyalaya.in|g' {} +
          
          # Also replace in standalone if it exists
          if [ -d ".next/standalone" ]; then
            find .next/standalone -type f -regex ".*\\.\\(js\\|json\\|html\\)" -exec sed -i 's|http://localhost:5005|https://way2vidyalaya.in|g' {} +
            find .next/standalone -type f -regex ".*\\.\\(js\\|json\\|html\\)" -exec sed -i 's|http://localhost:5000|https://way2vidyalaya.in|g' {} +
          fi
          
          echo "Replacement complete."
        `;
        const res1 = await runCmd(conn, replaceCmd);
        console.log(res1);

        console.log('\\n--- Restarting frontend server ---');
        const restartCmd = `
          export PATH=$PATH:/opt/alt/alt-nodejs22/root/usr/bin
          cd ${base}
          pkill -f "node server.js" || true
          sleep 2
          PORT=3000 HOSTNAME=127.0.0.1 nohup /opt/alt/alt-nodejs22/root/usr/bin/node server.js > frontend_new.log 2>&1 &
          sleep 3
          echo "Frontend restarted."
        `;
        const res2 = await runCmd(conn, restartCmd);
        console.log(res2);

      } catch (e) {
        console.error('Error:', e.message);
      }

      conn.end();
      resolve();
    });

    conn.on('error', (err) => {
      console.error('SSH Error:', err.message);
      reject(err);
    });

    conn.connect(SSH_CONFIG);
  });
}

patch().catch(console.error);
