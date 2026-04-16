const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175', port: 65002, 
  username: 'u615253054', password: 'Softurecs@123'
};

const conn = new Client();
const remotePath = '/home/u615253054/domains/way2vidyalaya.in/public_html';
const apiPath = `${remotePath}/api`; // FIXED PATH
const nodePath = '/opt/alt/alt-nodejs22/root/usr/bin/node';

conn.on('ready', () => {
  console.log('Connected.');
  const cmd = `
    pkill -u u615253054 node || true
    export HOME=/home/u615253054
    export PATH=$PATH:/opt/alt/alt-nodejs22/root/usr/bin
    
    cd ${apiPath} && nohup ${nodePath} src/server.js > backend_new.log 2>&1 &
    cd ${remotePath} && PORT=3000 HOSTNAME=127.0.0.1 nohup ${nodePath} server.js > frontend_new.log 2>&1 &
  `;
  
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      console.log('Final Restart Complete.');
      conn.end();
    });
  });
}).on('error', console.error).connect(config);
