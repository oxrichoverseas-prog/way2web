const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const conn = new Client();
const file = '/home/u615253054/domains/way2vidyalaya.in/public_html/api/src/config/database.js';

conn.on('ready', () => {
  conn.exec(`sed -i "s/if (config.db.dialect === 'sqlite')/if (false)/g" ${file}`, (err, stream) => {
    stream.on('close', () => {
      console.log('Database logic fixed.');
      conn.end();
    });
  });
}).on('error', console.error).connect(config);
