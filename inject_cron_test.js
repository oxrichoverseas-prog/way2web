const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

conn.on('ready', () => {
  conn.exec('echo "date >> /home/u615253054/domains/way2vidyalaya.in/public_html/cron_is_alive.log" >> /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh', (err, stream) => {
    if (err) throw err;
    stream.on('data', d => console.log(d.toString()));
    stream.on('close', () => conn.end());
  });
}).connect(config);
