const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = `
set -e
cd /www/wwwroot/way2vidyalaya.in/frontend
export PATH=/www/server/nodejs/v22.19.0/bin:$PATH

echo "=== Step 1: Remove broken tailwind packages ==="
rm -rf node_modules/tailwindcss
rm -rf node_modules/@tailwindcss
rm -rf node_modules/.cache
rm -rf .next

echo "=== Step 2: Reinstall tailwind packages explicitly ==="
npm install tailwindcss@4 @tailwindcss/postcss@4 --save-dev --force 2>&1

echo "=== Step 3: Verify installation ==="
node -e "console.log('tailwindcss:', require('tailwindcss/package.json').version)"
node -e "console.log('@tailwindcss/postcss:', require('@tailwindcss/postcss/package.json').version)"

echo "=== Step 4: Show postcss.config.mjs ==="
cat postcss.config.mjs

echo "=== Step 5: Build ==="
npm run build 2>&1

echo "=== Step 6: Check built CSS for Tailwind classes ==="
for f in .next/static/css/*.css; do
  echo "--- File: $f ($(wc -c < $f) bytes) ---"
  grep -co "lg:" "$f" 2>/dev/null && echo "  lg: classes FOUND" || echo "  lg: classes NOT FOUND"
  grep -co "hidden" "$f" 2>/dev/null && echo "  hidden class FOUND" || echo "  hidden NOT FOUND"
done

echo "=== Step 7: Restart PM2 ==="
pm2 restart w2v-frontend --update-env
pm2 list

echo "=== COMPLETE ==="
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
