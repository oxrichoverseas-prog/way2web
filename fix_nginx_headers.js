const { Client } = require('ssh2');

const conn = new Client();

const cmds = `
cat > /www/server/panel/vhost/nginx/way2vidyalaya.in.conf <<EOF
server {
    listen 80;
    server_name way2vidyalaya.in www.way2vidyalaya.in 193.203.162.239;
    return 301 https://way2vidyalaya.in\\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name way2vidyalaya.in www.way2vidyalaya.in 193.203.162.239;
    index index.html index.htm default.htm default.html;
    root /www/wwwroot/way2vidyalaya.in;
    
    #SSL-START
    ssl_certificate    /www/server/panel/vhost/cert/way2vidyalaya.in/fullchain.pem;
    ssl_certificate_key    /www/server/panel/vhost/cert/way2vidyalaya.in/privkey.pem;
    ssl_protocols TLSv1.1 TLSv1.2 TLSv1.3;
    ssl_ciphers EECDH+CHACHA20:EECDH+CHACHA20-draft:EECDH+AES128:RSA+AES128:EECDH+AES256:RSA+AES256:EECDH+3DES:RSA+3DES:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    add_header Strict-Transport-Security "max-age=31536000";
    error_page 497  https://\\$host\\$request_uri;
    #SSL-END

    # Set common proxy headers
    proxy_set_header Host \\$host;
    proxy_set_header X-Real-IP \\$remote_addr;
    proxy_set_header X-Forwarded-For \\$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \\$scheme;
    proxy_http_version 1.1;
    proxy_set_header Upgrade \\$http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_cache_bypass \\$http_upgrade;

    # DISABLE CACHING FOR REACT/NEXT JS chunks but pass headers
    location ~* \\.(?:html|js|css)$ {
        expires -1;
        add_header Cache-Control "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0";
        proxy_pass http://127.0.0.1:3000;
        
        # Must re-set headers inside location block
        proxy_set_header Host \\$host;
        proxy_set_header X-Real-IP \\$remote_addr;
        proxy_set_header X-Forwarded-For \\$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \\$scheme;
    }

    include /www/server/panel/vhost/nginx/extension/way2vidyalaya.in/*.conf;

    location /uploads/ {
        alias /www/wwwroot/way2vidyalaya.in/backend/uploads/;
        access_log off;
        expires 30d;
        add_header Cache-Control "public, max-age=2592000";
        add_header Access-Control-Allow-Origin "*";
    }

    location /api {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host \\$host;
        proxy_set_header X-Real-IP \\$remote_addr;
        proxy_set_header X-Forwarded-For \\$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \\$scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host \\$host;
        proxy_set_header X-Real-IP \\$remote_addr;
        proxy_set_header X-Forwarded-For \\$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \\$scheme;
    }

    location ~ ^/(\\.user.ini|\\.htaccess|\\.git|\\.env|\\.svn|\\.project|LICENSE|README.md)
    {
        return 404;
    }

    location ~ \\.well-known{
        allow all;
    }

    access_log  /www/wwwlogs/way2vidyalaya.in.log;
    error_log  /www/wwwlogs/way2vidyalaya.in.error.log;
}
EOF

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
