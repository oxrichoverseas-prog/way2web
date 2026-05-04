const { Client } = require('ssh2');

const conn = new Client();
const cmds = `
echo "Cleaning old build and starting new build..."
cd /www/wwwroot/way2vidyalaya.in/frontend
rm -rf .next
export PATH=/www/server/nodejs/v22.19.0/bin:$PATH
export NEXT_PUBLIC_API_URL=/api
npm run build
echo "Build completed. Restarting PM2 process..."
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
