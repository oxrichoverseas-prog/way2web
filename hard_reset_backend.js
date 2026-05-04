const { Client } = require('ssh2');

const conn = new Client();
const cmds = `
printf "PORT=5000\nNODE_ENV=production\nFRONTEND_URL=http://way2vidyalaya.in\nUPLOAD_PATH=./uploads\nJWT_SECRET=way2vidyalaya_jwt_secret_2024\nJWT_EXPIRES_IN=7d\n" > /www/wwwroot/way2vidyalaya.in/backend/.env
echo "Cleaned .env with printf"
pm2 delete w2v-backend
cd /www/wwwroot/way2vidyalaya.in/backend
pm2 start src/server.js --name w2v-backend
pm2 save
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
