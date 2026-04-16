const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175', port: 65002, 
  username: 'u615253054', password: 'Softurecs@123'
};

const conn = new Client();
const apiPath = '/home/u615253054/domains/way2vidyalaya.in/public_html/api';
const nodePath = '/opt/alt/alt-nodejs22/root/usr/bin/node';

conn.on('ready', () => {
  console.log('Connected. Seeding...');
  const cmd = `export HOME=/home/u615253054 && export PATH=$PATH:/opt/alt/alt-nodejs22/root/usr/bin && cd ${apiPath} && NODE_ENV=production ${nodePath} src/config/seed.js`;
  
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('data', d => process.stdout.write(d));
    stream.stderr.on('data', d => process.stderr.write(d));
    stream.on('close', () => {
      console.log('Seed Complete.');
      conn.end();
    });
  });
}).on('error', console.error).connect(config);
