const { Client } = require('ssh2');
const conn = new Client();
const config = { host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' };

const bPath = '/home/u615253054/domains/way2vidyalaya.in/public_html/api';
const fPath = '/home/u615253054/domains/way2vidyalaya.in/public_html';
const nodePath = '/opt/alt/alt-nodejs22/root/usr/bin/node';

conn.on('ready', () => {
  console.log('SSH Ready');
  const cmd = `
    echo "Stopping existing processes..."
    # Kill any node process running server.js or src/server.js
    pkill -f "node src/server.js" || true
    pkill -f "node server.js" || true
    sleep 3
    
    echo "Starting Backend on 5005..."
    cd ${bPath}
    # Use setsid and env
    setsid env PORT=5005 NODE_ENV=production ${nodePath} src/server.js > backend_final.log 2>&1 &
    
    sleep 4
    
    echo "Starting Frontend on 3000..."
    cd ${fPath}
    # Use setsid and env
    setsid env PORT=3000 HOSTNAME=127.0.0.1 NODE_ENV=production ${nodePath} server.js > frontend_final.log 2>&1 &
    
    sleep 6
    
    echo "--- FINAL STATUS ---"
    ps aux | grep node | grep -v grep
    echo "--- PORT LISTENERS ---"
    netstat -tupln | grep -E ":3000|:5005" || echo "NOT LISTENING"
  `;
  
  conn.exec(cmd, (err, stream) => {
    let out = '';
    stream.on('data', d => out += d);
    stream.stderr.on('data', d => out += d);
    stream.on('close', () => {
      console.log(out);
      conn.end();
    });
  });
}).connect(config);
