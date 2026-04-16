const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const startScript = `
#!/bin/bash
# Path to Node 22
NODE_PATH=/opt/alt/alt-nodejs22/root/usr/bin/node

# Kill existing
pkill -f "node src/server.js" || true
pkill -f "node server.js" || true
sleep 2

# Start Backend
cd /home/u615253054/domains/way2vidyalaya.in/public_html/api
export PORT=5005
export NODE_ENV=production
nohup $NODE_PATH src/server.js > backend_final.log 2>&1 &
disown

# Start Frontend
cd /home/u615253054/domains/way2vidyalaya.in/public_html
export PORT=3000
export HOSTNAME=127.0.0.1
export NODE_ENV=production
nohup $NODE_PATH server.js > frontend_final.log 2>&1 &
disown

echo "Servers started."
`;

conn.on('ready', () => {
  console.log('SSH Ready');
  // Write the script
  conn.exec(`cat > /home/u615253054/domains/way2vidyalaya.in/public_html/start_live.sh << 'EOF'
${startScript}
EOF
chmod +x /home/u615253054/domains/way2vidyalaya.in/public_html/start_live.sh
`, (err, stream) => {
    stream.on('close', () => {
      console.log('Script created. Executing...');
      // Execute and exit
      conn.exec(`/home/u615253054/domains/way2vidyalaya.in/public_html/start_live.sh`, (err2, stream2) => {
        stream2.on('data', d => console.log(d.toString()));
        stream2.on('close', () => {
          console.log('Execution finished. Closing connection.');
          conn.end();
        });
      });
    });
  });
}).connect(config);
