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
  conn.exec(`
    cd /home/u615253054/domains/way2vidyalaya.in/public_html/api
    /opt/alt/alt-nodejs22/root/usr/bin/node src/server.js > backend_test.log 2>&1 &
    BACKEND_PID=$!
    echo "Backend started with PID $BACKEND_PID"
    sleep 5
    echo "--- CHECKING IF STILL ALIVE ---"
    ps -p $BACKEND_PID
    echo "--- CURL CHECK ---"
    curl -s -I http://127.0.0.1:5005/api/settings/public
    echo "--- NETSTAT CHECK ---"
    netstat -tupln | grep 5005
    kill $BACKEND_PID
  `, (err, stream) => {
    if (err) throw err;
    stream.on('data', d => process.stdout.write(d));
    stream.on('close', () => {
      conn.end();
    });
  });
}).connect(config);
