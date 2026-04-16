const { Client } = require('ssh2');
const conn = new Client();
const config = `server
{
    listen 80;
    listen 443 ssl http2 ;
    server_name way2vidyalaya.in;
    index index.php index.html index.htm default.php default.htm default.html;
    root /www/wwwroot/way2vidyalaya.in;

    location / {
        add_header X-DEPLOY-NGINX "RECONFIGURED-3001";
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Rest of config...
    include /www/server/panel/vhost/nginx/extension/way2vidyalaya.in/*.conf;
    ssl_certificate    /www/server/panel/vhost/cert/way2vidyalaya.in/fullchain.pem;
    ssl_certificate_key    /www/server/panel/vhost/cert/way2vidyalaya.in/privkey.pem;
    ssl_protocols TLSv1.1 TLSv1.2 TLSv1.3;
    ssl_ciphers EECDH+CHACHA20:EECDH+CHACHA20-draft:EECDH+AES128:RSA+AES128:EECDH+AES256:RSA+AES256:EECDH+3DES:RSA+3DES:!MD5;
    ssl_prefer_server_ciphers on;
    add_header Strict-Transport-Security "max-age=31536000";
}`;

conn.on('ready', () => {
    conn.sftp((err, sftp) => {
        const stream = sftp.createWriteStream('/www/server/panel/vhost/nginx/way2vidyalaya.in.conf');
        stream.end(config);
        stream.on('close', () => {
            conn.exec('systemctl restart nginx', (e, s) => {
                s.on('close', () => {
                    console.log('NGINX OVERWRITTEN AND RESTARTED.');
                    conn.end();
                });
            });
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
