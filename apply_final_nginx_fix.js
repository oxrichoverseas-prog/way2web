const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const finalNginxConfig = `server
{
    listen 80;
    listen 443 ssl http2 ;
    server_name way2vidyalaya.in;
    index index.php index.html index.htm default.php default.htm default.html;
    root /www/wwwroot/way2vidyalaya.in;
    include /www/server/panel/vhost/nginx/extension/way2vidyalaya.in/*.conf;

    #CERT-APPLY-CHECK--START
    include /www/server/panel/vhost/nginx/well-known/way2vidyalaya.in.conf;
    #CERT-APPLY-CHECK--END

    if ($server_port !~ 443){
        rewrite ^(/.*)$ https://$host$1 permanent;
    }

    ssl_certificate    /www/server/panel/vhost/cert/way2vidyalaya.in/fullchain.pem;
    ssl_certificate_key    /www/server/panel/vhost/cert/way2vidyalaya.in/privkey.pem;
    ssl_protocols TLSv1.1 TLSv1.2 TLSv1.3;
    ssl_ciphers EECDH+CHACHA20:EECDH+CHACHA20-draft:EECDH+AES128:RSA+AES128:EECDH+AES256:RSA+AES256:EECDH+3DES:RSA+3DES:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_tickets on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    add_header Strict-Transport-Security "max-age=31536000";
    error_page 497  https://$host$request_uri;

    error_page 404 /404.html;
    error_page 502 /502.html;

    # Uploaded files - DEFINITIVE FIXED PATH
    location /uploads/ {
        alias /www/wwwroot/way2vidyalaya.in/backend/uploads/;
        add_header Access-Control-Allow-Origin *;
        add_header Cross-Origin-Resource-Policy cross-origin;
        expires 30d;
        autoindex on;
    }

    # Backend API proxy
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Frontend (Next.js)
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        
        # Disable proxy cache for frontend
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires "0";
    }

    access_log  /www/wwwlogs/way2vidyalaya.in.log;
    error_log  /www/wwwlogs/way2vidyalaya.in.error.log;
}`;

const conn = new Client();
conn.on('ready', () => {
    console.log('SSH Connected');
    conn.sftp((err, sftp) => {
        if (err) throw err;
        const remotePath = '/www/server/panel/vhost/nginx/way2vidyalaya.in.conf';
        const stream = sftp.createWriteStream(remotePath);
        stream.on('close', () => {
            console.log('Final Nginx config uploaded');
            conn.exec('nginx -t && nginx -s reload', (err, stream) => {
                if (err) throw err;
                let out = '';
                stream.on('close', (code) => {
                    console.log('Nginx reload result code: ' + code);
                    console.log('Output:', out);
                    conn.end();
                }).on('data', d => out += d).stderr.on('data', d => out += d);
            });
        });
        stream.end(finalNginxConfig);
    });
}).connect(config);
