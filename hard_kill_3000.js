const { Client } = require('ssh2');

const conn = new Client();
const cmds = `
echo "HARD KILLING PORT 3000 AND RESTARTING..."
pm2 stop w2v-frontend
pm2 delete w2v-frontend
fuser -k 3000/tcp
fuser -k 3000/tcp
# Ensure it is dead
sleep 2
cd /www/wwwroot/way2vidyalaya.in/frontend
pm2 start npm --name w2v-frontend -- run start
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
