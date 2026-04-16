const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const conn = new Client();

conn.on('ready', () => {
  conn.exec(`grep -r "new Sequelize" /home/u615253054/domains/way2vidyalaya.in/public_html/api/src`, (err, stream) => {
    stream.on('data', d => process.stdout.write(d)).on('close', () => conn.end());
  });
}).on('error', console.error).connect(config);
