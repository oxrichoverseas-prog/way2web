const { Client } = require('ssh2');
const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};
const conn = new Client();
conn.on('ready', () => {
  conn.exec('pm2 jlist', (err, stream) => {
    let out = '';
    stream.on('close', () => {
      const fe = JSON.parse(out).find(a => a.name === 'w2v-frontend');
      console.log('Status 1:', fe.pm2_env.status, 'restarts:', fe.pm2_env.restart_time);
      setTimeout(() => {
        conn.exec('pm2 jlist', (err, stream2) => {
          let out2 = '';
          stream2.on('close', () => {
             const fe2 = JSON.parse(out2).find(a => a.name === 'w2v-frontend');
             console.log('Status 2:', fe2.pm2_env.status, 'restarts:', fe2.pm2_env.restart_time);
             conn.end();
          }).on('data', d => out2 += d);
        });
      }, 5000);
    }).on('data', d => out += d);
  });
}).connect(config);
