const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();

conn.on('ready', () => {
  console.log('SSH connection ready, opening SFTP...');
  conn.sftp((err, sftp) => {
    if (err) throw err;
    console.log('Uploading fix_logos.sql...');
    sftp.fastPut('backend/fix_logos.sql', '/www/wwwroot/way2vidyalaya.in/backend/fix_logos.sql', {}, (err) => {
      if (err) throw err;
      console.log('Uploading execute_logos.js...');
      sftp.fastPut('backend/execute_logos.js', '/www/wwwroot/way2vidyalaya.in/backend/execute_logos.js', {}, (err) => {
        if (err) throw err;
        console.log('Executing node execute_logos.js remotely...');
        conn.exec('cd /www/wwwroot/way2vidyalaya.in/backend && node execute_logos.js', (err, stream) => {
          if (err) throw err;
          stream.on('close', (code, signal) => {
            console.log('Done mapping logos.');
            conn.end();
          }).on('data', (data) => process.stdout.write(data)).stderr.on('data', data => process.stderr.write(data));
        });
      });
    });
  });
}).connect({
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
});
