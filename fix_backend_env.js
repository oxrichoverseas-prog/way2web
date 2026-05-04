const { Client } = require('ssh2');

const conn = new Client();
const cmds = `
cd /www/wwwroot/way2vidyalaya.in/backend
# Update .env
cat > .env <<EOF
# Server
PORT=5000
NODE_ENV=production

# Database (Postgres or SQLite fallback)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=way2vidyalaya
DB_USER=root
DB_PASSWORD=

# JWT
JWT_SECRET=way2vidyalaya_jwt_secret_2024
JWT_EXPIRES_IN=7d

# File Storage
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760

# Frontend URL
FRONTEND_URL=https://way2vidyalaya.in
EOF

# Fix permissions and restart
export PATH=/www/server/nodejs/v22.19.0/bin:$PATH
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
