const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/server/panel/vhost/nginx',
    'sed -i "/proxy_set_header X-Forwarded-Proto https;/a \\        proxy_hide_header Cache-Control;" way2vidyalaya.in.conf',
    'nginx -t && nginx -s reload'
  ].join('; ');

  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    });
  });
}).connect(VPS);
