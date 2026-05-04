const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend',
    'echo "=== All lg: rules in CSS ==="',
    'grep -oP "\\.lg[^{]+" .next/static/css/*.css | head -20',
    'echo ""',
    'echo "=== All sm: rules in CSS ==="', 
    'grep -oP "\\.sm[^{]+" .next/static/css/*.css | head -10',
    'echo ""',
    'echo "=== Check .flex class ==="',
    'grep -oP "\\.flex\\{[^}]+" .next/static/css/*.css | head -5',
    'echo ""',
    'echo "=== Hidden class ==="',
    'grep -oP "\\.hidden\\{[^}]+" .next/static/css/*.css | head -5',
    'echo ""',
    'echo "=== Does lg:flex exist in 1024px media query? ==="',
    'grep -A1 "min-width:1024px" .next/static/css/*.css | head -20'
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
