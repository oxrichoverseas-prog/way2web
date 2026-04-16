const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const conn = new Client();
const file = '/home/u615253054/domains/way2vidyalaya.in/public_html/api/src/config/index.js';

conn.on('ready', () => {
  conn.exec(`sed -i "s/dialect: process.env.DB_DIALECT || 'sqlite'/dialect: 'mysql'/g" ${file}`, (err, stream) => {
    stream.on('close', () => {
      console.log('Dialect fixed.');
      conn.end();
    });
  });
}).on('error', console.error).connect(config);
