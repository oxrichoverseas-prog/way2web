const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const conn = new Client();
const remotePath = '/home/u615253054/domains/way2vidyalaya.in/public_html';

conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    if (err) throw err;
    console.log('SFTP ready.');
    
    // Upload proxy.php as index.php
    sftp.fastPut('proxy.php', `${remotePath}/index.php`, (err) => {
      if (err) throw err;
      console.log('index.php (proxy) uploaded.');

      // Update .htaccess
      const htContent = `DirectoryIndex index.php
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^(.*)$ index.php [QSA,L]`;

      conn.exec(`echo "${htContent}" > ${remotePath}/.htaccess`, (err, stream) => {
        if (err) throw err;
        stream.on('close', () => {
          console.log('.htaccess updated.');
          conn.end();
        });
      });
    });
  });
}).on('error', console.error).connect(config);
