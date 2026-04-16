const { Client } = require('ssh2');
const conn = new Client();
const config = { host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' };

conn.on('ready', () => {
  console.log('SSH Ready');
  // Run frontend without nohup to see output
  conn.exec(`cd /home/u615253054/domains/way2vidyalaya.in/public_html && PORT=3000 /opt/alt/alt-nodejs22/root/usr/bin/node server.js`, (err, stream) => {
    stream.on('data', d => console.log('STDOUT: ' + d));
    stream.stderr.on('data', d => console.log('STDERR: ' + d));
    stream.on('close', () => { console.log('Stream closed'); conn.end(); });
    
    setTimeout(() => {
       console.log('Ending test...');
       conn.end();
       process.exit(0);
    }, 10000);
  });
}).connect(config);
