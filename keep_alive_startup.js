const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

conn.on('ready', () => {
  console.log('SSH Ready');
  const cmd = `
    cd /home/u615253054/domains/way2vidyalaya.in/public_html/api
    /opt/alt/alt-nodejs22/root/usr/bin/node src/server.js > backend_final.log 2>&1 &
    cd /home/u615253054/domains/way2vidyalaya.in/public_html
    PORT=3000 /opt/alt/alt-nodejs22/root/usr/bin/node server.js > frontend_final.log 2>&1 &
    echo "Wait 10s..."
    sleep 300
  `;
  conn.exec(cmd, (err, stream) => {
    stream.on('data', d => console.log(d.toString()));
    console.log('Keeping SSH alive for 5 minutes...');
  });
}).connect(config);
