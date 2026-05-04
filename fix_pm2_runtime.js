const { Client } = require('ssh2');

const conn = new Client();
const cmds = `
echo "FIXING PERMISSIONS AND RESTARTING PM2..."
cd /www/wwwroot/way2vidyalaya.in/frontend
chmod -R +x node_modules/.bin/
pm2 restart 1
pm2 logs 1 --lines 20 --raw
`;

conn.on('ready', () => {
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code, signal) => {
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).connect({
  host: '193.203.162.239',
  port: 22,
  username: 'root',
  password: 'Softurecs@123'
});
