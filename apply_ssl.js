const { Client } = require('ssh2');

const conn = new Client();
const cmds = `
# Apply SSL Config to Nginx
sed -i '/listen 80;/a \\    listen 443 ssl http2;\\n    #SSL-START\\n    ssl_certificate    /www/server/panel/vhost/cert/way2vidyalaya.in/fullchain.pem;\\n    ssl_certificate_key    /www/server/panel/vhost/cert/way2vidyalaya.in/privkey.pem;\\n    ssl_protocols TLSv1.1 TLSv1.2 TLSv1.3;\\n    ssl_ciphers EECDH+CHACHA20:EECDH+CHACHA20-draft:EECDH+AES128:RSA+AES128:EECDH+AES256:RSA+AES256:EECDH+3DES:RSA+3DES:!MD5;\\n    ssl_prefer_server_ciphers on;\\n    ssl_session_cache shared:SSL:10m;\\n    ssl_session_timeout 10m;\\n    add_header Strict-Transport-Security "max-age=31536000";\\n    error_page 497  https://$host$request_uri;\\n    #SSL-END' /www/server/panel/vhost/nginx/way2vidyalaya.in.conf

# Add HTTP to HTTPS redirect
sed -i 's/listen 80;/    listen 80;\\n    return 301 https:\\/\\/way2vidyalaya.in$request_uri;/' /www/server/panel/vhost/nginx/way2vidyalaya.in.conf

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
