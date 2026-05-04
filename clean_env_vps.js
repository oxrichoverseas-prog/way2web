const { Client } = require('ssh2');

const conn = new Client();
const cmds = `
echo "PORT=5000" > /www/wwwroot/way2vidyalaya.in/backend/.env
echo "NODE_ENV=production" >> /www/wwwroot/way2vidyalaya.in/backend/.env
echo "FRONTEND_URL=http://way2vidyalaya.in" >> /www/wwwroot/way2vidyalaya.in/backend/.env
echo "UPLOAD_PATH=./uploads" >> /www/wwwroot/way2vidyalaya.in/backend/.env
echo "JWT_SECRET=way2vidyalaya_jwt_secret_2024" >> /www/wwwroot/way2vidyalaya.in/backend/.env
echo "JWT_EXPIRES_IN=7d" >> /www/wwwroot/way2vidyalaya.in/backend/.env
echo "Backend .env cleaned."
pm2 restart w2v-backend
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
