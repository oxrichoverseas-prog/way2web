const { Client } = require('ssh2');

const conn = new Client();
const cmds = `
# Add way2api location block
sed -i '/location \\/api {/i \\    # New API endpoint to bypass HSTS\\n    location \\/way2api {\\n        proxy_pass http://127.0.0.1:5000;\\n        proxy_http_version 1.1;\\n        proxy_set_header Upgrade $http_upgrade;\\n        proxy_set_header Connection "upgrade";\\n        proxy_set_header Host $host;\\n        proxy_cache_bypass $http_upgrade;\\n        proxy_set_header X-Real-IP $remote_addr;\\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\\n        proxy_set_header X-Forwarded-Proto $scheme;\\n        rewrite ^/way2api/(.*) /api/$1 break;\\n    }\\n' /www/server/panel/vhost/nginx/way2vidyalaya.in.conf
nginx -t && nginx -s reload
`;

conn.on('ready', () => {
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code, signal) => {
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).connect({
  host: '193.203.162.239',
  port: 22,
  username: 'root',
  password: 'Softurecs@123'
});
