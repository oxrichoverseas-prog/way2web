const { Client } = require('ssh2');
const conn = new Client();

const VPS = {
  host: '193.203.162.239',
  port: 22,
  username: 'root',
  password: '&BZaGNNV1Qukv)Gr.Tz2'
};

conn.on('ready', () => {
  conn.exec('ls -la /www/wwwroot/way2vidyalaya.in/frontend/.next && pm2 info w2v-frontend', (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end())
          .on('data', (data) => console.log(data.toString()))
          .stderr.on('data', (data) => console.error(data.toString()));
  });
}).connect(VPS);
