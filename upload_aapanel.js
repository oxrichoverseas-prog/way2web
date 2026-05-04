const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    if (err) throw err;
    console.log('Connected via SFTP');
    
    console.log('Uploading backend...');
    sftp.fastPut('backend.zip', '/www/wwwroot/way2vidyalaya.in/backend.zip', (err) => {
      if (err) throw err;
      
      console.log('Uploading frontend...');
      sftp.fastPut('frontend.zip', '/www/wwwroot/way2vidyalaya.in/frontend.zip', (err) => {
        if (err) throw err;
        
        console.log('Extracting on server...');
        conn.exec('cd /www/wwwroot/way2vidyalaya.in && unzip -o backend.zip -d backend && unzip -o frontend.zip -d frontend && rm backend.zip frontend.zip', (err, stream) => {
          if (err) throw err;
          stream.on('close', () => {
             console.log('Done!');
             conn.end();
          }).on('data', (data) => {
             process.stdout.write(data);
          });
        });
      });
    });
  });
}).connect({
  host: '193.203.162.239',
  port: 22,
  username: 'root',
  password: 'Softurecs@123'
});
