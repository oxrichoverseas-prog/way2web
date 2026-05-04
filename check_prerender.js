const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };
function run(conn, cmd) {
  return new Promise((resolve, reject) => {
    console.log(`> ${cmd}`);
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => { out += d; process.stdout.write(d); });
      stream.stderr.on('data', d => { out += d; process.stderr.write(d); });
      stream.on('close', () => resolve(out.trim()));
    });
  });
}
const conn = new Client();
conn.on('ready', async () => {
  const base = '/www/wwwroot/way2vidyalaya.in/frontend';

  // Check if prerendered HTML has old order
  console.log('--- Checking prerendered HTML ---');
  await run(conn, `grep -n 'Featured Universities\\|Find Your Perfect' ${base}/.next/server/app/index.html 2>/dev/null | head -5`);

  // Check standalone prerendered
  await run(conn, `grep -n 'Featured Universities\\|Find Your Perfect' ${base}/.next/standalone/.next/server/app/index.html 2>/dev/null | head -5`);

  // Check the .rsc files
  await run(conn, `grep -c 'Featured Universities' ${base}/.next/server/app/index.rsc 2>/dev/null`);
  
  // Check if there's a cached page
  await run(conn, `ls -la ${base}/.next/server/app/index* 2>/dev/null`);
  await run(conn, `ls -la ${base}/.next/standalone/.next/server/app/index* 2>/dev/null`);

  conn.end();
}).on('error', err => console.error(err.message)).connect(VPS);
