const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = `
cd /www/wwwroot/way2vidyalaya.in/frontend
export PATH=/www/server/nodejs/v22.19.0/bin:$PATH

echo "=== CSS files in .next ==="
find .next/static/css -name "*.css" -exec ls -la {} \\;

echo ""
echo "=== Checking for Tailwind classes in built CSS ==="
# Check if 'hidden' or 'lg\\:flex' appear in the CSS
for f in .next/static/css/*.css; do
  echo "--- File: $f ($(wc -c < $f) bytes) ---"
  grep -c "hidden" "$f" 2>/dev/null || echo "  hidden: NOT FOUND"
  grep -c "lg:" "$f" 2>/dev/null || echo "  lg: NOT FOUND"
  # Show first 500 chars to understand what's in it
  echo "  First 300 chars:"
  head -c 300 "$f"
  echo ""
  echo ""
done

echo "=== tailwindcss version ==="
node -e "console.log(require('tailwindcss/package.json').version)" 2>/dev/null || echo "cannot read version"

echo "=== @tailwindcss/postcss version ==="
node -e "console.log(require('@tailwindcss/postcss/package.json').version)" 2>/dev/null || echo "cannot read version"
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
