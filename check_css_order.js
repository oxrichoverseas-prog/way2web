const { execSync } = require('child_process');

const cmds = [
  'cd /www/wwwroot/way2vidyalaya.in/frontend',
  'echo "Finding line numbers in CSS for flex and lg:hidden"',
  'grep -n "{\\display:flex}" .next/static/css/*.css || true',
  'grep -n ".flex{" .next/static/css/*.css || true',
  'grep -n ".lg\\\\:hidden{" .next/static/css/*.css || true'
].join('; ');

const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };
const conn = new Client();
conn.on('ready', () => {
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end()).on('data', data => process.stdout.write(data));
  });
}).connect(VPS);
