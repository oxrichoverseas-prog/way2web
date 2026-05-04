const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };

const conn = new Client();
conn.on('ready', () => {
  console.log('Connected');
  // 1. Wipe cache
  console.log('Wiping Nginx proxy cache...');
  conn.exec('rm -rf /www/server/nginx/proxy_cache_dir/*', (err, stream) => {
    stream.on('close', () => {
      // 2. Restart Nginx
      console.log('Restarting Nginx...');
      conn.exec('systemctl restart nginx', (err, stream) => {
        stream.on('close', () => {
          // 3. Start PM2
          console.log('Starting PM2 processes...');
          conn.exec('pm2 start all', (err, stream) => {
            stream.on('close', () => {
              console.log('Done!');
              conn.end();
            });
          });
        });
      });
    });
  });
}).connect(VPS);
