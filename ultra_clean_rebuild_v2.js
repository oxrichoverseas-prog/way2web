const { Client } = require('ssh2');

const conn = new Client();
const cmds = `
echo "FIXING PERMISSIONS AND BUILDING..."
cd /www/wwwroot/way2vidyalaya.in/frontend
chmod +x node_modules/.bin/next
rm -rf .next
rm -rf node_modules/.cache
export PATH=/www/server/nodejs/v22.19.0/bin:$PATH
export NEXT_PUBLIC_API_URL=/api
npm run build
pm2 restart w2v-frontend --update-env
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
