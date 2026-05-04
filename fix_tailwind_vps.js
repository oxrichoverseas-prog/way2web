const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = `
set -e
cd /www/wwwroot/way2vidyalaya.in/frontend
export PATH=/www/server/nodejs/v22.19.0/bin:$PATH

echo "=== Node & npm versions ==="
node --version
npm --version

echo "=== Checking if tailwindcss is installed ==="
ls node_modules/tailwindcss/package.json 2>/dev/null && echo "FOUND" || echo "MISSING"
ls node_modules/@tailwindcss/postcss/package.json 2>/dev/null && echo "FOUND" || echo "MISSING"

echo "=== PostCSS config ==="
cat postcss.config.mjs

echo "=== Installing dependencies with NODE_ENV=development ==="
NODE_ENV=development npm install --include=dev 2>&1 | tail -20

echo "=== Re-checking tailwindcss ==="
ls node_modules/tailwindcss/package.json 2>/dev/null && echo "tailwindcss: FOUND" || echo "tailwindcss: MISSING!"
ls node_modules/@tailwindcss/postcss/package.json 2>/dev/null && echo "@tailwindcss/postcss: FOUND" || echo "@tailwindcss/postcss: MISSING!"

echo "=== Starting build ==="
rm -rf .next
NODE_ENV=production npm run build 2>&1 | tail -40

echo "=== Restarting PM2 ==="
pm2 restart w2v-frontend --update-env
pm2 list

echo "=== ALL DONE ==="
`;
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      console.log('Exit code:', code);
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).connect(VPS);
