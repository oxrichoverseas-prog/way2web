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
  const nukeCmd = `
    echo "NUKING ALL NODE PROCESSES..."
    pkill -9 -u u615253054 node || true
    sleep 5
    
    echo "STARTING BACKEND..."
    cd /home/u615253054/domains/way2vidyalaya.in/public_html/api
    PORT=5005 NODE_ENV=production nohup /opt/alt/alt-nodejs22/root/usr/bin/node src/server.js >> backend_final.log 2>&1 &
    
    echo "STARTING FRONTEND..."
    cd /home/u615253054/domains/way2vidyalaya.in/public_html
    PORT=3000 HOSTNAME=0.0.0.0 NODE_ENV=production nohup /opt/alt/alt-nodejs22/root/usr/bin/node server.js >> frontend_final.log 2>&1 &
    
    sleep 5
    echo "CHECKING WITH CURL LOCALLY..."
    curl -I http://127.0.0.1:3000
    curl -I http://127.0.0.1:5005/api/settings/public
  `;
  conn.exec(nukeCmd, (err, stream) => {
    if (err) throw err;
    stream.on('data', d => process.stdout.write(d));
    stream.on('close', () => conn.end());
  });
}).connect(config);
