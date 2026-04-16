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
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => out += d.toString());
      stream.stderr.on('data', d => out += d.toString());
      stream.on('close', () => resolve(out));
    });
  });
}

async function findLocalhost() {
  return new Promise((resolve, reject) => {
    conn.on('ready', async () => {
      try {
        const base = '/home/u615253054/domains/way2vidyalaya.in/public_html';
        console.log(await runCmd(conn, `
          echo "GREPPING FOR LOCALHOST in .next"
          grep -ro "http://localhost:[0-9]*" ${base}/.next | sort | uniq -c
        `));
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

findLocalhost().catch(console.error);
