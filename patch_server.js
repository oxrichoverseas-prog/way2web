const { Client } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    if (err) throw err;
    sftp.fastPut('e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/backend/src/server.js', '/www/wwwroot/way2vidyalaya.in/backend/src/server.js', (err) => {
      if (err) throw err;
      console.log('Server file updated. Restarting backend...');
      conn.exec('cd /www/wwwroot/way2vidyalaya.in/backend && pm2 restart w2v-backend', (err, stream) => {
        if (err) throw err;
        stream.on('close', () => {
          console.log('Backend restarted!');
          conn.end();
        }).on('data', d => process.stdout.write(d)).stderr.on('data', d => process.stderr.write(d));
      });
    });
  });
}).connect(config);
