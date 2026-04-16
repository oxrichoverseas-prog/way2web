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
    echo "Updating index.php to port 3001..."
    sed -i 's/$port = 3000;/$port = 3001;/g' /home/u615253054/domains/way2vidyalaya.in/public_html/index.php
    
    echo "Updating watchdog.sh to port 3001..."
    sed -i 's/:3000 /:3001 /g' /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh
    sed -i 's/PORT=3000/PORT=3001/g' /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh
    
    echo "Starting Frontend on port 3001..."
    cd /home/u615253054/domains/way2vidyalaya.in/public_html
    PORT=3001 HOSTNAME=127.0.0.1 NODE_ENV=production nohup /opt/alt/alt-nodejs22/root/usr/bin/node server.js >> frontend_3001.log 2>&1 &
    
    sleep 5
    echo "Verifying 3001 with curl..."
    curl -I http://127.0.0.1:3001
  `;
  conn.exec(cmd, (err, stream) => {
    stream.on('data', d => process.stdout.write(d));
    stream.on('close', () => conn.end());
  });
}).connect(config);
