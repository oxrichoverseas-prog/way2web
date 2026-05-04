const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend',
    'echo "=== CSS file hash ==="',
    'ls -la .next/static/css/',
    'echo ""',
    'echo "=== Search for lg hidden in CSS ==="',
    'grep -o "lg.hidden" .next/static/css/*.css | head -5',
    'echo ""',
    'echo "=== Search for display:none in CSS ==="',
    'grep -c "display:none" .next/static/css/*.css',
    'echo ""',
    'echo "=== Search for 1024px in CSS ==="',
    'grep -c "1024px" .next/static/css/*.css',
    'echo ""',
    'echo "=== Extract the lg hidden rule ==="',
    'grep -oP ".lg....hidden[^}]+" .next/static/css/*.css | head -3',
    'echo ""',
    'echo "=== Check .hidden class ==="',
    'grep -oP "\\.hidden\\{[^}]+" .next/static/css/*.css | head -3'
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
