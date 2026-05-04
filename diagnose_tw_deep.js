const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend',
    'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
    // Check what Tailwind v4 version is really installed and if it has the right structure
    'echo "=== Tailwind dist files ==="',
    'ls node_modules/tailwindcss/dist/ 2>/dev/null || echo "no dist dir"',
    'ls node_modules/tailwindcss/ 2>/dev/null',
    // Check @tailwindcss/postcss structure  
    'echo "=== @tailwindcss/postcss files ==="',
    'ls node_modules/@tailwindcss/postcss/dist/ 2>/dev/null || echo "no dist dir"',
    // Check if there is a tailwind.config file needed
    'echo "=== Any tailwind config? ==="',
    'ls tailwind.config.* 2>/dev/null || echo "no tailwind config file"',
    // Test: create a simple test to see if Tailwind processes
    'echo "=== Test: grep for hidden class in source ==="',
    'grep -r "hidden" src/components/layout/Navbar.tsx | head -3',
    'grep -r "lg:flex" src/components/layout/Navbar.tsx | head -3',
    // Check the actual CSS output content more thoroughly
    'echo "=== First 1000 chars of built CSS ==="',
    'head -c 1000 .next/static/css/*.css',
    'echo ""',
    'echo "=== Last 500 chars of built CSS ==="', 
    'tail -c 500 .next/static/css/*.css',
    'echo ""',
    // Check if maybe @import "tailwindcss" is even being processed
    'echo "=== Search for tailwind preflight/reset in CSS ==="',
    'grep -c "border-box" .next/static/css/*.css || echo "0"',
    'grep -c "line-height" .next/static/css/*.css || echo "0"',
    'grep -c "@media" .next/static/css/*.css || echo "0"'
  ].join('; ');

  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      console.log('\nExit code:', code);
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).connect(VPS);
